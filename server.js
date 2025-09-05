import express, { json } from 'express';
import cors from 'cors';
import { config } from 'dotenv';
config(); // ✅ Load .env variables immediately
import { OpenAI } from 'openai';
import { createPool } from 'mysql';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import twilio from 'twilio';
import bcrypt from 'bcrypt';


const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);







config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(json());


const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// MySQL Connection Pool
const db = createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'car_rental',
});

// ✅ your existing API routes (don’t change them)
app.get("/api/hello", (req, res) => {
  res.json({ message: "Hello from backend" });
});

// Translation Endpoint
app.post('/api/translate', async (req, res) => {
  const { text, targetLang } = req.body;
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: `Translate this to ${targetLang}: "${text}"` }],
    });
    const translatedText = completion.choices[0].message.content.trim();
    res.json({ translatedText });
  } catch (err) {
    console.error('Translation error:', err.message);
    res.status(500).json({ error: 'Translation failed' });
  }
});


// Create a transporter for sending emails
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
  },
});

// Function to send emails
const sendEmails = async (customerMailOptions, adminMailOptions) => {
  await transporter.sendMail(customerMailOptions);
  await transporter.sendMail(adminMailOptions);
};

// Function to send WhatsApp messages
const sendWhatsAppMessage = async (phone, message) => {
  const whatsappMessage = {
      messaging_product: "whatsapp",
      to: phone,
      text: { body: message },
  };

  const response = await axios.post(`https://graph.facebook.com/v13.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, whatsappMessage, {
      headers: {
          'Authorization': `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
          'Content-Type': 'application/json'
      }
  });
  return response; // Return response for logging
};



// // Send reminder email in English
// const sendReminderEmail = async (booking) => {
//   const mailOptions = {
//     from: `"FGS Car Rental" <${process.env.EMAIL_USER}>`,
//     to: booking.email,
//     subject: "Reminder: Update Your Booking Status",
//     text: `
// Hello ${booking.full_names},

// Your booking return date (${new Date(
//       booking.return_date
//     ).toLocaleDateString()}) is overdue by 1 day, and the booking status is still "${booking.status}".

// Please update your booking status to "Returned" if you have not done so.

// Thank you!
// FGS Car Rental
//     `,
//   };

//   try {
//     await transporter.sendMail(mailOptions);
//     console.log(`✅ Reminder email sent to: ${booking.email}`);
//   } catch (err) {
//     console.error("❌ Failed to send email:", err);
//   }
// };

// // Check for overdue bookings
// const checkOverdueBookings = () => {
//   const sql = `
//     SELECT * FROM car_rental_transactions
//     WHERE status != 'Returned'
//       AND return_date <= DATE_SUB(NOW(), INTERVAL 1 DAY)
//   `;

//   db.query(sql, async (err, results) => {
//     if (err) return console.error("DB error:", err);

//     for (const booking of results) {
//       await sendReminderEmail(booking);
//     }
//   });
// };

// // Run every hour
// setInterval(checkOverdueBookings, 60 * 60 * 1000);

// // Run once immediately on server start
// checkOverdueBookings();
// Send reminder email in English
const sendReminderEmail = async (booking) => {
  const today = new Date();
  const returnDate = new Date(booking.return_date);
  
  // Calculate number of overdue days
  const diffTime = today - returnDate; // difference in milliseconds
  const overdueDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)); // convert to days

  const mailOptions = {
    from: `"FGS Car Rental" <${process.env.EMAIL_USER}>`,
    to: booking.email,
    subject: "Reminder: Make Return",
    text: `
Hello ${booking.full_names},

Your booking return date (${returnDate.toLocaleDateString()}) is overdue by ${overdueDays} day${overdueDays > 1 ? 's' : ''}, and the booking status is still "${booking.status}".

Please make return.

Thank you!
FGS Car Rental Services / Call us on (+250) 788 891 625 / (+250) 788 212 648 / (+250) 788 959 538
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Reminder email sent to: ${booking.email} (${overdueDays} day${overdueDays > 1 ? 's' : ''} overdue)`);
  } catch (err) {
    console.error("❌ Failed to send email:", err);
  }
};

// Check for overdue bookings
const checkOverdueBookings = () => {
  const sql = `
    SELECT * FROM car_rental_transactions
    WHERE status != 'Returned'
      AND return_date < NOW()
  `;

  db.query(sql, async (err, results) => {
    if (err) return console.error("DB error:", err);

    for (const booking of results) {
      await sendReminderEmail(booking);
    }
  });
};

// Run every 10 hours
setInterval(checkOverdueBookings, 10 * 60 * 60 * 1000);


// Run once immediately on server start
checkOverdueBookings();
// 🚀 Email API Route
app.post('/api/send-email', async (req, res) => {
  const {
    email,
    full_names,
    phone,
    driver_support,
    selected_provinces,
    identification_type,
    identification_value,
    purpose,
    departure_date,
    return_date,
    days,
    car_price,
    total_amount,
    payment_method,
    booking_number,
   
    license_permit,            // ✅ Add this
    license_location,          // ✅ Add this
    license_expiry_date, 
  } = req.body;

  console.log('📦 Received email request:', req.body);

  // ✅ Validate recipient email
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ message: 'A valid email is required' });
  }

  // ✅ Configure transporter
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    },
  });

  // ✅ Define HTML emails
  const customerMailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'FGS Car Rental Services Confirmation',
    html: `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
            body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 20px;
                background-color: #f4f4f4;
            }
            .container {
                max-width: 600px;
                margin: auto;
                background: white;
                padding: 20px;
                border-radius: 8px;
                box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            }
            h3 {
                color: #333;
            }
            ul {
                list-style-type: none;
                padding: 0;
            }
            li {
                margin: 10px 0;
            }
            .payment-info {
                background-color: #e9f5ff;
                padding: 10px;
                border-left: 4px solid #007bff;
            }
            .footer {
                margin-top: 20px;
                font-size: 0.9em;
                color: #555;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h3>Hello ${full_names || 'Customer'},</h3>
            <p>Thank you for booking with us. Here are your booking details:</p>
            <ul>
                <li><strong>Phone:</strong> ${phone}</li>
                <li><strong>Driver Support:</strong> ${driver_support}</li>
                <li><strong>Provinces:</strong> ${selected_provinces}</li>
                <li><strong>Identification:</strong> ${identification_type} - ${identification_value}</li>
                <li><strong>Purpose:</strong> ${purpose}</li>
                <li><strong>Departure:</strong> ${departure_date.split("T")[0]}</li>
                <li><strong>Return:</strong> ${return_date.split("T")[0]}</li>
                <li><strong>Days:</strong> ${days}</li>
                <li><strong>Car Price:</strong> ${Number(car_price).toLocaleString()} RWF/day</li>
                <li><strong>Total Amount:</strong> ${Number(total_amount).toLocaleString()} RWF</li>
                <li><strong>Payment Method:</strong> ${payment_method}</li>
                <li><strong>Booking Number:</strong> ${booking_number}</li>
                <li><strong>License Permit:</strong> ${license_permit || 'N/A'}</li>
  <li><strong>License Location:</strong> ${license_location || 'N/A'}</li>
  <li><strong>License Expiry Date:</strong> ${license_expiry_date?.split("T")[0] || 'N/A'}</li>
            </ul>
            <div class="payment-info">
                <p>Please confirm your payment through:</p>
                <p><strong>Mobile Money:</strong> Dial: <strong>*182*1*1*0791196394*${Number(total_amount).toLocaleString()}*PIN#</strong></p>
                <p><strong>Account Number:</strong> 123456789098987 <strong>Bank Name</strong></p>
            </div>
            <p>We’ll be in touch shortly to confirm your booking.</p>
            <div class="footer">
                <p>Thank you for choosing FGS Car Rental Services!</p>
            </div>
        </div>
    </body>
    </html>`
  };

  const adminMailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.EMAIL_USER,
    subject: 'New Booking',
    html: ` 
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
            body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 20px;
                background-color: #f4f4f4;
            }
            .container {
                max-width: 600px;
                margin: auto;
                background: white;
                padding: 20px;
                border-radius: 8px;
                box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            }
            h3 {
                color: #333;
            }
            ul {
                list-style-type: none;
                padding: 0;
            }
            li {
                margin: 10px 0;
            }
            .footer {
                margin-top: 20px;
                font-size: 0.9em;
                color: #555;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h3>New Booking Notification</h3>
            <p>A new booking has been made with the following details:</p>
            <ul>
                <li><strong>Customer Name:</strong> ${full_names}</li>
                <li><strong>Email:</strong> ${email}</li>
                <li><strong>Phone:</strong> ${phone}</li>
                <li><strong>Driver Support:</strong> ${driver_support}</li>
                <li><strong>Provinces:</strong> ${selected_provinces}</li>
                <li><strong>Identification:</strong> ${identification_type} - ${identification_value}</li>
                <li><strong>Purpose:</strong> ${purpose}</li>
                <li><strong>Departure:</strong> ${departure_date.split("T")[0]}</li>
                <li><strong>Return:</strong> ${return_date.split("T")[0]}</li>
                <li><strong>Days:</strong> ${days}</li>
                <li><strong>Car Price:</strong> ${Number(car_price).toLocaleString()} RWF/day</li>
                <li><strong>Total Amount:</strong> ${Number(total_amount).toLocaleString()} RWF</li>
                <li><strong>Payment Method:</strong> ${payment_method}</li>
                <li><strong>Booking Number:</strong> ${booking_number}</li>
                <li><strong>License Permit:</strong> ${license_permit || 'N/A'}</li>
  <li><strong>License Location:</strong> ${license_location || 'N/A'}</li>
  <li><strong>License Expiry Date:</strong> ${license_expiry_date?.split("T")[0] || 'N/A'}</li>
            </ul>
            </ul>
            <div class="footer">
                <p>Thank you for your attention!</p>
            </div>
        </div>
    </body>
    </html>
  `
  };

  // ✅ Format WhatsApp message
  const formattedMessage = `
Hello ${full_names || 'Customer'},
Your booking with FGS Car Rental Services has been received.

Booking Details:
- Phone: ${phone}
- Driver Support: ${driver_support}
- Provinces: ${selected_provinces}
- ID: ${identification_type} - ${identification_value}
- Purpose: ${purpose}
- Departure: ${departure_date.split("T")[0]}
- Return: ${return_date.split("T")[0]}
- Days: ${days}
- Car Price: ${Number(car_price).toLocaleString()} RWF/day
- Total: ${Number(total_amount).toLocaleString()} RWF
- Payment: ${payment_method}
- Booking Number: ${booking_number}
- License Permit: ${license_permit || 'N/A'}
- License Location: ${license_location || 'N/A'}
- License Expiry: ${license_expiry_date?.split("T")[0] || 'N/A'}

📲 Pay with Mobile Money:
Dial: *182*1*1*0791196394*${Number(total_amount)}*PIN#

Thank you for choosing FGS Car Rental Services!
`;

  // ✅ Try sending all (WhatsApp and Email) and send ONE response
  try {
    // ✅ Send WhatsApp messages
    await client.messages.create({
      from: process.env.TWILIO_WHATSAPP_NUMBER,
      to: `whatsapp:+25${phone}`,
      body: formattedMessage,
    });

    await client.messages.create({
      from: process.env.TWILIO_WHATSAPP_NUMBER,
      to: 'whatsapp:+250791196394',
      body: `📢 New Booking Alert:\n\n${formattedMessage}`,
    });

    console.log('✅ WhatsApp messages sent');

  } catch (whatsErr) {
    console.error('❌ WhatsApp sending failed:', whatsErr.message);
    // Don't send response here
  }

  try {
    // ✅ Send emails
    await transporter.sendMail(customerMailOptions);
    await transporter.sendMail(adminMailOptions);

    console.log('✅ Emails sent to:', email, 'and', process.env.EMAIL_USER);
    return res.status(200).json({ message: 'Emails and WhatsApp messages sent!' });

  } catch (emailErr) {
    console.error('❌ Email sending failed:', emailErr.message);
    return res.status(500).json({ message: 'Failed to send emails', error: emailErr.message });
  }
});


// 🚀 Email API Route
app.post('/api/status-send-email', async (req, res) => {
  const {
    email,
    full_names,
    phone,
    driver_support,
    selected_provinces,
    identification_type,
    identification_value,
    purpose,
    departure_date,
    return_date,
    days,
    car_price,
    total_amount,
    payment_method,
    status,
    booking_number,
    response,
    license_permit,
  license_location,
  license_expiry_date,

    
  } = req.body;

  console.log('📦 Received email request:', req.body);

  // ✅ Validate recipient email
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ message: 'A valid email is required' });
  }

  // ✅ Configure transporter
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,       // From .env
      pass: process.env.EMAIL_PASS        // App password from Gmail
    },
  });

  // ✅ Define email content
const mailOptions = {
  from: process.env.EMAIL_USER,
  to: email,
  subject: 'FGS Car Rental Services Confirmation',
  html: `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
            body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 20px;
                background-color: #f4f4f4;
            }
            .container {
                max-width: 600px;
                margin: auto;
                background: white;
                padding: 20px;
                border-radius: 8px;
                box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            }
            h3 {
                color: #333;
            }
            ul {
                list-style-type: none;
                padding: 0;
            }
            li {
                margin: 10px 0;
            }
            .footer {
                margin-top: 20px;
                font-size: 0.9em;
                color: #555;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h3>Hello ${full_names || 'Customer'},</h3>
            <p>Your booking status has been updated to: <strong>${status}</strong>.</p>
            
            <p>Thank you for booking with us. Here are your booking details:</p>
            <ul>
            <li><strong>Response for your bookings:</strong> ${response}</li>
                <li><strong>Phone:</strong> ${phone}</li>
                <li><strong>Driver Support:</strong> ${driver_support}</li>
                <li><strong>Provinces:</strong> ${selected_provinces}</li>
                <li><strong>Identification:</strong> ${identification_type} - ${identification_value}</li>
                <li><strong>Purpose:</strong> ${purpose}</li>
                <li><strong>Departure:</strong> ${departure_date.split("T")[0]}</li>
                <li><strong>Return:</strong> ${return_date.split("T")[0]}</li>
                <li><strong>Days:</strong> ${days}</li>
                <li><strong>Car Price:</strong> ${Number(car_price).toLocaleString()} RWF/day</li>
                <li><strong>Total Amount:</strong> ${Number(total_amount).toLocaleString()} RWF</li>
                <li><strong>Payment Method:</strong> ${payment_method}</li>
                <li><strong>Booking Number:</strong> ${booking_number}</li>

                
                <li><strong>License Permit:</strong> ${license_permit || 'N/A'}</li>
                <li><strong>License Location:</strong> ${license_location || 'N/A'}</li>
                <li><strong>License Expiry Date:</strong> ${license_expiry_date?.split("T")[0] || 'N/A'}</li>

                
            </ul>
            <p>Contact Us:  <strong>phone:(+250) 788 891 625 / 788 212 648</strong>.</p>
            <div class="footer">
                <p>Thank you for choosing FGS Car Rental Services!</p>
            </div>
        </div>
    </body>
    </html>
  `
};

  try {
    await transporter.sendMail(mailOptions);
    console.log('✅ Email sent to:', email);
    res.status(200).json({ message: 'Email sent successfully!' });
  } catch (err) {
    console.error('❌ Email sending failed:', err);
    res.status(500).json({ message: 'Failed to send email', error: err.message });
  }
});
app.post('/api/rental-transactions', (req, res) => {
  const {
    full_names,
    phone,
    email,
    driver_support,
    selected_provinces,
    identification_type,
    identification_value,
    purpose,
    car_id,
    departure_date,
    return_date,
    days,
    car_price,
    total_amount,
    payment_method,
    communication_channels,
    license_permit,
  license_location,
  license_expiry_date
  } = req.body;

  const sql = `INSERT INTO car_rental_transactions 
  (full_names, phone, email, driver_support, selected_provinces, identification_type, 
   identification_value, purpose, car_id, departure_date, return_date, days, 
   car_price, total_amount, payment_method, communication_channels, 
   license_permit, license_location, license_expiry_date, status) 
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  // Added status

  const values = [
    full_names,
    phone,
    email,
    driver_support,
    selected_provinces,
    identification_type,
    identification_value,
    purpose,
    car_id,
    departure_date,
    return_date,
    days,
    car_price,
    total_amount,
    payment_method,
    communication_channels,
    license_permit,
    license_location,
    license_expiry_date,
    'pending' // Insert 'pending' as default status
  ];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error('Error inserting rental transaction:', err);
      res.status(500).json({ error: 'Failed to save rental transaction' });
    } else {
      res.json({ message: 'Rental transaction saved successfully', id: result.insertId });
    }
  });
});

app.get('/api/rental-transactions', (req, res) => {
  const sql = 'SELECT * FROM car_rental_transactions ORDER BY id DESC';

  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching rental transactions:', err);
      res.status(500).json({ error: 'Failed to fetch rental transactions' });
    } else {
      res.json(results);
    }
  });
});




app.get('/api/rental-transactions/:id', (req, res) => {
  const { id } = req.params;

  const sql = 'SELECT * FROM car_rental_transactions WHERE id = ?';

  db.query(sql, [id], (err, results) => {
    if (err) {
      console.error('Error fetching rental transaction:', err);
      res.status(500).json({ error: 'Failed to fetch rental transaction' });
    } else if (results.length === 0) {
      res.status(404).json({ error: 'Transaction not found' });
    } else {
      res.json(results[0]);
    }
  });
});
app.put('/api/rental-transactions/:id', (req, res) => {
  const { id } = req.params;
  const {
    full_names,
    phone,
    email,
    driver_support,
    selected_provinces,
    identification_type,
    identification_value,
    purpose,
    car_id,
    departure_date,
    return_date,
    days,
    car_price,
    total_amount,
    payment_method,
    communication_channels,
    status // Added status
  } = req.body;

  const sql = `UPDATE car_rental_transactions SET 
    full_names = ?, phone = ?, email = ?, driver_support = ?, selected_provinces = ?, 
    identification_type = ?, identification_value = ?, purpose = ?, car_id = ?, 
    departure_date = ?, return_date = ?, days = ?, car_price = ?, total_amount = ?, 
    payment_method = ?, communication_channels = ?, status = ?  -- Added this line
    WHERE id = ?`;

  const values = [
    full_names,
    phone,
    email,
    driver_support,
    selected_provinces,
    identification_type,
    identification_value,
    purpose,
    car_id,
    departure_date,
    return_date,
    days,
    car_price,
    total_amount,
    payment_method,
    communication_channels,
    status, // Added to values
    id
  ];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error('Error updating rental transaction:', err);
      res.status(500).json({ error: 'Failed to update rental transaction' });
    } else {
      res.json({ message: 'Rental transaction updated successfully' });
    }
  });
});
app.put('/api/rental-transactionss/:id', (req, res) => {
  const { id } = req.params;
  const {
    departure_date,
    return_date,
    days,
    total_amount,
  } = req.body;

  const sql = `UPDATE car_rental_transactions SET
    departure_date = ?, 
    return_date = ?, 
    days = ?, 
    total_amount = ?
  WHERE id = ?`;

  const values = [
    departure_date,
    return_date,
    days,
    total_amount,
    id
  ];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error('Error updating rental transaction:', err);
      res.status(500).json({ error: 'Failed to update rental transaction' });
    } else {
      res.json({ message: 'Rental transaction updated successfully' });
    }
  });
});


app.delete('/api/rental-transactions/:id', (req, res) => {
  const { id } = req.params;

  const sql = 'DELETE FROM car_rental_transactions WHERE id = ?';

  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error('Error deleting rental transaction:', err);
      res.status(500).json({ error: 'Failed to delete rental transaction' });
    } else {
      res.json({ message: 'Rental transaction deleted successfully' });
    }
  });
});
// ✅ Correct route for fetching bookings by email
app.get('/api/rental-transactions/user/:email', (req, res) => {
  const { email } = req.params;

  const sql = 'SELECT * FROM car_rental_transactions WHERE email = ? ORDER BY id DESC';

  db.query(sql, [email], (err, results) => {
    if (err) {
      console.error('Error fetching rental transactions for user:', err);
      res.status(500).json({ error: 'Failed to fetch user transactions' });
    } else {
      res.json(results);
    }
  });
});






app.get('/api/total-revenue', (req, res) => {
  const totalSql = `
    SELECT SUM(total_amount) as total_revenue 
    FROM car_rental_transactions 
    WHERE status='approved'
  `;

  const dailySql = `
    SELECT DATE(created_at) as date, SUM(total_amount) as daily_revenue
    FROM car_rental_transactions
    WHERE status = 'approved'
    GROUP BY DATE(created_at)
    ORDER BY date DESC
    LIMIT 2
  `;

  db.query(totalSql, (err, totalResult) => {
    if (err) {
      console.error('Error fetching total revenue:', err);
      return res.status(500).json({ error: 'Failed to fetch total revenue' });
    }

    db.query(dailySql, (err, dailyResult) => {
      if (err) {
        console.error('Error fetching daily revenue:', err);
        return res.status(500).json({ error: 'Failed to fetch daily revenue' });
      }

      res.json({
        totalRevenue: totalResult[0]?.total_revenue || 0,
        dailyRevenue: dailyResult || []
      });
    });
  });
});



app.get('/api/earnings-summary', (req, res) => {
  const sql = `
    SELECT 
      MONTH(departure_date) AS month,
      SUM(total_amount) AS earnings
    FROM car_rental_transactions
    WHERE status = 'approved'
    GROUP BY MONTH(departure_date)
    ORDER BY MONTH(departure_date)
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching earnings summary:', err);
      return res.status(500).json({ error: 'Failed to fetch earnings summary' });
    }

    // Map results by month number
    const earningsMap = {};
    results.forEach(row => {
      earningsMap[row.month] = row.earnings;
    });

    // Create an array of 12 months, fill missing months with 0
    const series = Array.from({ length: 12 }, (_, i) => earningsMap[i + 1] || 0);

    res.json({ series });
  });
});


app.get('/api/booking-overview', (req, res) => {
  const sql = `
    SELECT 
      DAYOFWEEK(DATE(created_at)) AS day_of_week,
      COUNT(*) AS bookings
    FROM car_rental_transactions
    WHERE status = 'approved'
    GROUP BY DAYOFWEEK(DATE(created_at))
    ORDER BY DAYOFWEEK(DATE(created_at))
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching booking overview:', err);
      return res.status(500).json({ error: 'Failed to fetch booking overview' });
    }

    const bookingsMap = {};

    results.forEach(row => {
      let dayIndex;
      if (row.day_of_week === 1) {
        dayIndex = 6; // Sunday
      } else {
        dayIndex = row.day_of_week - 2; // Monday = 0
      }
      bookingsMap[dayIndex] = row.bookings;
    });

    const series = Array.from({ length: 7 }, (_, i) => bookingsMap[i] || 0);

    res.json(series);
  });
});


// Express + MySQL endpoint
app.get('/api/booking-status-summary', (req, res) => {
  const sql = `
    SELECT status, COUNT(*) AS count
    FROM car_rental_transactions
    GROUP BY status
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching booking status summary:', err);
      return res.status(500).json({ error: 'Failed to fetch booking status summary' });
    }

    // Map results to an object like { approved: 5, pending: 3, failed: 2 }
    const summary = { failed: 0, pending: 0, approved: 0 }; // default all to 0

    results.forEach(row => {
      const status = row.status.toLowerCase();
      if (summary.hasOwnProperty(status)) {
        summary[status] = row.count;
      }
    });

    res.json(summary);
  });
});


// Update status AND response for a booking
app.post("/booking-response", (req, res) => {
  const { bookingId, action, message } = req.body;

  if (!bookingId || !action) {
    return res.status(400).json({ error: "Booking ID and action are required" });
  }

  const sql = `UPDATE car_rental_transactions SET status = ?, response = ? WHERE id = ?`;

  db.query(sql, [action, message || null, bookingId], (err, result) => {
    if (err) {
      console.error("Error updating booking:", err);
      return res.status(500).json({ error: "Failed to update booking" });
    }

    res.json({ success: true, message: "Booking updated successfully" });
  });
});



// Get all unique brands
app.get('/brands', (req, res) => {
  db.query('SELECT DISTINCT brand as name FROM cars', (err, results) => {
    if (err) return res.status(500).json(err);
    // Add IDs to the brands
    const brandsWithIds = results.map((brand, index) => ({
      id: index + 1,
      name: brand.name
    }));
    res.json(brandsWithIds);
  });
});

// Add a new brand (by adding a placeholder car)
app.post('/brands', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Brand name is required' });

  const placeholderCar = {
    title: `${name} Placeholder`,
    brand: name,
    price: 0,
    seats: 0,
    transmission: 'Automatic',
    fuel: 0,
    fueltype: 'Gasoline',
    images: JSON.stringify(['/placeholder.jpg'])
  };

  db.query('INSERT INTO cars SET ?', placeholderCar, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ id: result.insertId, name });
  });
});


// Route to get all car types
app.get('/api/cars', (req, res) => {
  db.query('SELECT * FROM car_types', (err, results) => {
    if (err) throw err;
    res.json(results);
  });
});


// Update a brand name (across all cars)
app.put('/brands/:oldName', (req, res) => {
  const { oldName } = req.params;
  const { newName } = req.body;
  
  if (!newName) return res.status(400).json({ error: 'New brand name is required' });

  db.query(
    'UPDATE cars SET brand = ? WHERE brand = ?',
    [newName, oldName],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ success: true });
    }
  );
});

// Delete a brand (and all its cars)
app.delete('/brands/:name', (req, res) => {
  const { name } = req.params;
  
  db.query('DELETE FROM cars WHERE brand = ?', [name], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ success: true });
  });
});

// GET all cars (filtered by brand if provided)
app.get('/cars', (req, res) => {
  const brand = req.query.brand;
  const query = brand
    ? 'SELECT * FROM cars WHERE brand = ?'
    : 'SELECT * FROM cars';
  db.query(query, brand ? [brand] : [], (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results.map(car => ({
      ...car,
      images: typeof car.images === 'string' ? JSON.parse(car.images) : car.images
    })));
  });
});

// POST: Add new car
app.post('/cars', (req, res) => {
  const { title, brand, price, seats, transmission, fuel, fueltype, images } = req.body;
  const status = 'available'; // default

  const sql = `
    INSERT INTO cars 
    (title, brand, price, seats, transmission, fuel, fueltype, images, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [title, brand, price, seats, transmission, fuel, fueltype, JSON.stringify(images), status],
    (err, result) => {
      if (err) {
        console.error("Error inserting car:", err);
        return res.status(500).json({ error: "Failed to add car" });
      }

      res.json({
        id: result.insertId,
        title,
        brand,
        price,
        seats,
        transmission,
        fuel,
        fueltype,
        images,
        status
      });
    }
  );
});

// PUT: Update car
app.put('/cars/:id', (req, res) => {
  const { id } = req.params;
  const { title, brand, price, seats, transmission, fuel, fueltype, images, status } = req.body;

  db.query(
    'UPDATE cars SET title=?, brand=?, price=?, seats=?, transmission=?, fuel=?, fueltype=?, images=?, status=? WHERE id=?',
    [title, brand, price, seats, transmission, fuel, fueltype, JSON.stringify(images), status, id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ success: true });
    }
  );
});


// DELETE
app.delete('/cars/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM cars WHERE id=?', [id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ success: true });
  });
});

// Add these routes to your existing server.js file

// Get admin profile
app.get('/api/admin/profile', (req, res) => {
  db.query('SELECT * FROM admins LIMIT 1', (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (results.length === 0) return res.status(404).json({ error: 'Admin profile not found' });
    
    const admin = results[0];
    res.json({
      firstName: admin.first_name,
      lastName: admin.last_name,
      dob: admin.dob.toISOString().split('T')[0], // Format as YYYY-MM-DD
      email: admin.email,
      phone: admin.phone,
      country: admin.country,
      city: admin.city,
      password: admin.password
    });
  });
});

app.get('/stats/rented-cars', (req, res) => {
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);

  const rentedCarsCountQuery = `SELECT COUNT(*) AS count FROM cars WHERE status = 'rented'`;

  const dailyRentalsQuery = `
    SELECT
      SUM(CASE WHEN DATE(departure_date) = ? THEN 1 ELSE 0 END) AS todayCount,
      SUM(CASE WHEN DATE(departure_date) = ? THEN 1 ELSE 0 END) AS yesterdayCount
    FROM car_rental_transactions
    WHERE status IN ('pending', 'approved')
  `;

  db.query(rentedCarsCountQuery, (err, rentedResults) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch rented cars count', details: err });

    const rentedCount = rentedResults[0].count || 0;

    db.query(dailyRentalsQuery, [today, yesterday], (err, dailyResults) => {
      if (err) return res.status(500).json({ error: 'Failed to fetch daily rentals', details: err });

      const { todayCount = 0, yesterdayCount = 0 } = dailyResults[0];
      let change = "+0%";

      if (todayCount === 0 && yesterdayCount === 0) {
        change = "+0%";
      } else if (yesterdayCount === 0 && todayCount > 0) {
        change = "New";
      } else if (yesterdayCount > 0) {
        const percentChange = ((todayCount - yesterdayCount) / yesterdayCount) * 100;
        change = Math.abs(percentChange) > 200
          ? `${percentChange > 0 ? "+" : ""}100%`
          : `${percentChange >= 0 ? "+" : ""}${percentChange.toFixed(1)}%`;
      }

      res.json({
        count: rentedCount,
        today: todayCount,
        yesterday: yesterdayCount,
        change
      });
    });
  });
});


app.get('/stats/available-cars', (req, res) => {
  const countQuery = `SELECT COUNT(*) AS availableCount FROM cars WHERE status = 'available'`;
  const carsQuery = `SELECT * FROM cars WHERE status = 'available'`;

  db.query(countQuery, (err, countResult) => {
    if (err) return res.status(500).json({ error: "Error fetching count" });

    const availableCount = countResult[0].availableCount;

    db.query(carsQuery, (err2, cars) => {
      if (err2) return res.status(500).json({ error: "Error fetching cars" });

      res.json({
        count: availableCount,
        cars,
      });
    });
  });
});

app.get('/api/search', (req, res) => {
  const keyword = `%${req.query.q}%`;

  const queries = [
    {
      name: 'cars',
      sql: 'SELECT * FROM cars WHERE title LIKE ? OR brand LIKE ?',
      params: [keyword, keyword],
    },
    {
      name: 'passengers',
      sql: 'SELECT * FROM passengers WHERE name LIKE ? OR email LIKE ?',
      params: [keyword, keyword],
    },
    {
      name: 'transactions',
      sql: 'SELECT * FROM car_rental_transactions WHERE phone LIKE ? OR booking_number LIKE ?',
      params: [keyword, keyword],
    },
    {
      name: 'admins',
      sql: 'SELECT * FROM admins WHERE first_name LIKE ? OR last_name LIKE ?',
      params: [keyword, keyword],
    },
  ];

  const results = [];
  let completed = 0;
  let hasError = false;

  console.log("🔍 Incoming search query:", req.query.q);

  queries.forEach((q) => {
    db.query(q.sql, q.params, (err, rows) => {
      if (hasError) return;

      if (err) {
        console.error(`❌ Error querying ${q.name}:`, err);
        hasError = true;
        return res.status(500).json({ error: 'Database error' });
      }

      if (rows.length > 0) {
        console.log(`✅ Match found in ${q.name}:`, rows.length, "result(s)");
        results.push({ type: q.name, data: rows });
      }

      completed++;
      if (completed === queries.length && !hasError) {
        if (results.length === 0) {
          console.log("⚠️ No matches found.");
          return res.status(404).json({ message: 'No results found' });
        }
        return res.json(results); // Send response once all are complete
      }
    });
  });
});




// Update admin profile
app.put('/api/admin/profile', (req, res) => {
  const { firstName, lastName, dob, email, phone, country, city,password } = req.body;
  
  db.query(
    `UPDATE admins SET 
      first_name = ?, 
      last_name = ?, 
      dob = ?, 
      email = ?, 
      phone = ?, 
      country = ?, 
      city = ? ,
      password = ?

    WHERE id = ?`,
    [firstName, lastName, dob, email, phone, country, city, password],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Failed to update profile' });
      res.json({ success: true });
    }
  );
});

// Delete admin account
app.delete('/api/admin/profile', (req, res) => {
  db.query('DELETE FROM admins WHERE id = 1', (err, result) => {
    if (err) return res.status(500).json({ error: 'Failed to delete account' });
    res.json({ success: true });
  });
});






// ===================
// PASSENGERS ENDPOINTS
// ===================

// Get all passengers
app.get('/api/passengers', (req, res) => {
  db.query('SELECT * FROM passengers', (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(results);
  });
});

// Add passenger
app.post('/api/passengers', (req, res) => {
  const { name, email, username, status, role, joined, lastActive } = req.body;
  db.query(
    'INSERT INTO passengers (name, email, username, status, role, joined, lastActive) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [name, email, username, status, role, joined, lastActive],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Failed to add passenger' });
      res.json({ id: result.insertId, ...req.body });
    }
  );
});

// Update passenger
app.put('/api/passengers/:id', (req, res) => {
  const { id } = req.params;
  const { name, email, username, status, role, joined, lastActive } = req.body;
  db.query(
    'UPDATE passengers SET name=?, email=?, username=?, status=?, role=?, joined=?, lastActive=? WHERE id=?',
    [name, email, username, status, role, joined, lastActive, id],
    (err) => {
      if (err) return res.status(500).json({ error: 'Failed to update passenger' });
      res.json({ success: true });
    }
  );
});

// Delete passenger
app.delete('/api/passengers/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM passengers WHERE id=?', [id], (err) => {
    if (err) return res.status(500).json({ error: 'Failed to delete passenger' });
    res.json({ success: true });
  });
});



// Passenger Registration
app.post('/api/passengers/register', async (req, res) => {
  const { name, email, username, password } = req.body;

  // Check for duplicates
  db.query('SELECT * FROM passengers WHERE email = ? OR username = ?', [email, username], async (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });

    if (results.length > 0) {
      return res.status(400).json({ error: 'Email or username already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const passenger = {
      name,
      email,
      username,
      password: hashedPassword,
      role: 'Passenger',
      status: 'Active',
      joined: new Date(),
      lastActive: new Date(),
    };

    db.query('INSERT INTO passengers SET ?', passenger, (err, result) => {
      if (err) return res.status(500).json({ error: 'Failed to register passenger' });
      res.status(201).json({ message: 'Passenger registered successfully' });
    });
  });
});

app.post('/api/passengers/login', (req, res) => {
  const { email, password } = req.body;

  db.query('SELECT * FROM passengers WHERE email = ? OR username = ?', [email, email], async (err, results) => {
    if (err || results.length === 0) return res.status(401).json({ error: 'Invalid email/username or password' });

    const passenger = results[0];
    const isMatch = await bcrypt.compare(password, passenger.password);

    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: passenger.id, role: 'Passenger' }, 'your_secret_key', { expiresIn: '1d' });

    res.json({
      token,
      role: 'Passenger',
      name: passenger.name,
    });
  });
});



// ===================
// RESERVATIONS ENDPOINTS
// ===================

// Get all reservations
app.get('/api/reservations', (req, res) => {
  db.query('SELECT * FROM reservations ORDER BY booking_date DESC', (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(results);
  });
});

 // Add passenger (signup)
app.post('/api/passengers', (req, res) => {
  const { name, email, username, status = 'Active', role = 'Passenger', joined, lastActive, password } = req.body;

  if (!name || !email || !username || !password) {
    return res.status(400).json({ error: 'Please fill all required fields' });
  }

  const joinedDate = joined || new Date();
  const lastActiveDate = lastActive || new Date();

  db.query(
    `INSERT INTO passengers (name, email, username, status, role, joined, lastActive, password)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [name, email, username, status, role, joinedDate, lastActiveDate, password], // Store password as-is
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Failed to add passenger' });
      res.status(201).json({
        id: result.insertId,
        name,
        email,
        username,
        status,
        role,
        joined: joinedDate,
        lastActive: lastActiveDate
      });
    }
  );
});


// Passenger login
app.post('/api/passengers/login', (req, res) => {
  const { email, password } = req.body;

  db.query('SELECT * FROM passengers WHERE email = ?', [email], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (results.length === 0) return res.status(401).json({ error: 'Invalid email or password' });

    const passenger = results[0];

    // Direct password comparison (no hashing)
    if (passenger.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: passenger.id, role: passenger.role }, 'secret123', { expiresIn: '1d' });

    res.json({
      message: 'Passenger login successful',
      token,
      role: passenger.role,
      redirect: '/'
    });
  });
});

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  jwt.verify(token, 'your_secret_key', (err, payload) => {
    if (err) return res.status(403).json({ error: 'Forbidden' });
    req.userId = payload.id;
    next();
  });
}


// GET passenger profile
app.get('/api/passengers/profile', authenticateToken, (req, res) => {
  db.query(
    'SELECT name, email, username, status, joined, lastActive FROM passengers WHERE id = ?',
    [req.userId],
    (err, results) => {
      if (err || results.length === 0) return res.status(404).json({ error: 'Profile not found' });
      res.json(results[0]);
    }
  );
});

// UPDATE passenger profile
app.put('/api/passengers/profile', authenticateToken, async (req, res) => {
  const { name, email, username, password } = req.body;
  let query = 'UPDATE passengers SET name=?, email=?, username=?';
  const params = [name, email, username];

  if (password) {
    const hashed = await bcrypt.hash(password, 10);
    query += ', password=?';
    params.push(hashed);
  }

  query += ' WHERE id=?';
  params.push(req.userId);

  db.query(query, params, (err) => {
    if (err) return res.status(500).json({ error: 'Update failed' });
    res.json({ success: true });
  });
});

// DELETE passenger account
app.delete('/api/passengers/profile', authenticateToken, (req, res) => {
  db.query('DELETE FROM passengers WHERE id = ?', [req.userId], (err) => {
    if (err) return res.status(500).json({ error: 'Deletion failed' });
    res.json({ success: true });
  });
});


// Admin login
app.post('/api/admins/login', (req, res) => {
  const { email, password } = req.body;

  db.query('SELECT * FROM admins WHERE email = ?', [email], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (results.length === 0) return res.status(401).json({ error: 'Invalid email or password' });

    const admin = results[0];

    // Direct password comparison (no hashing)
    if (admin.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: admin.id, role: admin.role }, 'secret123', { expiresIn: '1d' });

    res.json({
      message: 'Admin login successful',
      token,
      role: admin.role,
      redirect: admin.role === 'SuperAdmin' ? '/admin-dashboard' : '/'
    });
  });
});

// Add reservation
app.post('/api/reservations', (req, res) => {
  const {
    booking_no, full_name, email, phone,
    booking_date, pickup_date, return_date,
    pickup_location, return_location, status,
    purpose, driver_support,
    identification_document, number_of_passengers, channel
  } = req.body;

  db.query(
    `INSERT INTO reservations 
      (booking_no, full_name, email, phone, booking_date, pickup_date, return_date, pickup_location, return_location, status, purpose, driver_support, identification_document, number_of_passengers, channel)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      booking_no, full_name, email, phone,
      booking_date, pickup_date, return_date,
      pickup_location, return_location, status,
      purpose, driver_support,
      identification_document, number_of_passengers, channel
    ],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Failed to add reservation' });
      res.json({ id: result.insertId, ...req.body });
    }
  );
});

// Update reservation
app.put('/api/reservations/:id', (req, res) => {
  const { id } = req.params;
  const {
    full_name, email, phone,
    booking_date, pickup_date, return_date,
    pickup_location, return_location, status,
    purpose, driver_support,
    identification_document, number_of_passengers, channel
  } = req.body;

  db.query(
    `UPDATE reservations SET
      full_name=?, email=?, phone=?,
      booking_date=?, pickup_date=?, return_date=?,
      pickup_location=?, return_location=?, status=?,
      purpose=?, driver_support=?,
      identification_document=?, number_of_passengers=?, channel=?
    WHERE id=?`,
    [
      full_name, email, phone,
      booking_date, pickup_date, return_date,
      pickup_location, return_location, status,
      purpose, driver_support,
      identification_document, number_of_passengers, channel,
      id
    ],
    (err) => {
      if (err) return res.status(500).json({ error: 'Failed to update reservation' });
      res.json({ success: true });
    }
  );
});

// Delete reservation
app.delete('/api/reservations/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM reservations WHERE id=?', [id], (err) => {
    if (err) return res.status(500).json({ error: 'Failed to delete reservation' });
    res.json({ success: true });
  });
});
// Get all featured news
app.get('/api/news', (req, res) => {
  db.query('SELECT * FROM news WHERE is_featured = 1 ORDER BY created_at DESC', (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(results);
  });
});
// Get all featured news
app.get('/api/allnews', (req, res) => {
  db.query('SELECT * FROM news', (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(results);
  });
});

// Get news by ID
app.get('/api/news/:id', (req, res) => {
  const { id } = req.params;
  db.query('SELECT * FROM news WHERE id = ?', [id], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (!results.length) return res.status(404).json({ error: 'News not found' });
    res.json(results[0]);
  });
});

// Create news
app.post('/api/news', (req, res) => {
  const { title, image, content, date, category, is_featured = false, link } = req.body;

  if (!title || !content || !category) {
    return res.status(400).json({ error: 'Title, content, and category are required' });
  }

  db.query(
    'INSERT INTO news (title, image, content, date, category, is_featured, link) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [title, image, content, date || new Date(), category, is_featured, link],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Failed to create news' });

      db.query('SELECT * FROM news WHERE id = ?', [result.insertId], (err2, newItem) => {
        if (err2) return res.status(500).json({ error: 'Database error' });
        res.status(201).json(newItem[0]);
      });
    }
  );
});

// Update news
app.put('/api/news/:id', (req, res) => {
  const { id } = req.params;
  const { title, image, content, date, category, is_featured = false, link } = req.body;

  if (!title || !content || !category) {
    return res.status(400).json({ error: 'Title, content, and category are required' });
  }

  db.query(
    'UPDATE news SET title=?, image=?, content=?, date=?, category=?, is_featured=?, link=? WHERE id=?',
    [title, image, content, date || new Date(), category, is_featured, link, id],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Failed to update news' });
      if (!result.affectedRows) return res.status(404).json({ error: 'News not found' });

      db.query('SELECT * FROM news WHERE id=?', [id], (err2, updatedItem) => {
        if (err2) return res.status(500).json({ error: 'Database error' });
        res.json(updatedItem[0]);
      });
    }
  );
});

// Delete news
app.delete('/api/news/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM news WHERE id = ?', [id], (err, result) => {
    if (err) return res.status(500).json({ error: 'Failed to delete news' });
    if (!result.affectedRows) return res.status(404).json({ error: 'News not found' });
    res.json({ success: true });
  });
});

// Toggle featured
app.patch('/api/news/:id/featured', (req, res) => {
  const { id } = req.params;
  const { is_featured } = req.body;

  db.query('UPDATE news SET is_featured = ? WHERE id = ?', [is_featured, id], (err, result) => {
    if (err) return res.status(500).json({ error: 'Failed to update featured status' });
    if (!result.affectedRows) return res.status(404).json({ error: 'News not found' });

    db.query('SELECT * FROM news WHERE id=?', [id], (err2, updatedItem) => {
      if (err2) return res.status(500).json({ error: 'Database error' });
      res.json(updatedItem[0]);
    });
  });
});

// Get featured news
app.get('/api/news/featured', (req, res) => {
  db.query('SELECT * FROM news WHERE is_featured = TRUE ORDER BY created_at DESC', (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(results);
  });
});


// Get all advertisements
app.get('/api/advertisements', (req, res) => {
  db.query('SELECT * FROM advertisement', (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    // Parse texts JSON for each record
    const ads = results.map(ad => ({
      ...ad,
      texts: typeof ad.texts === 'string' ? JSON.parse(ad.texts) : ad.texts
    }));
    res.json(ads);
  });
});

// Get advertisement by ID
app.get('/api/advertisements/:id', (req, res) => {
  const { id } = req.params;
  db.query('SELECT * FROM advertisement WHERE id = ?', [id], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (!results.length) return res.status(404).json({ error: 'Advertisement not found' });
    const ad = results[0];
    ad.texts = typeof ad.texts === 'string' ? JSON.parse(ad.texts) : ad.texts;
    res.json(ad);
  });
});

// Create new advertisement
app.post('/api/advertisements', (req, res) => {
  const { texts, mediaType, mediaSrc, visible } = req.body;

  if (!texts || !mediaType || !mediaSrc) {
    return res.status(400).json({ error: 'texts, mediaType, and mediaSrc are required' });
  }

  // texts should be JSON string or object
  const textsJson = typeof texts === 'string' ? texts : JSON.stringify(texts);

  db.query(
    'INSERT INTO advertisement (texts, mediaType, mediaSrc, visible) VALUES (?, ?, ?, ?)',
    [textsJson, mediaType, mediaSrc, visible ? 1 : 0],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Failed to create advertisement' });
      db.query('SELECT * FROM advertisement WHERE id = ?', [result.insertId], (err2, newAds) => {
        if (err2) return res.status(500).json({ error: 'Database error' });
        const ad = newAds[0];
        ad.texts = typeof ad.texts === 'string' ? JSON.parse(ad.texts) : ad.texts;
        res.status(201).json(ad);
      });
    }
  );
});


app.get('/api/displayed/advertisements', (req, res) => {
  db.query('SELECT * FROM advertisement WHERE visible = 1', (err, results) => {
    if (err) {
      console.error('Database query error:', err);
      return res.status(500).json({ error: 'Database query failed' });
    }

    const allSlides = [];

    results.forEach(ad => {
      let textsArray = [];

      try {
        textsArray = JSON.parse(ad.texts);
      } catch (e) {
        console.error('Error parsing texts JSON:', e);
      }

      // Fallback if it's not an array
      if (!Array.isArray(textsArray)) {
        textsArray = [];
      }

      textsArray.forEach(text => {
        allSlides.push({
          mediaType: ad.mediaType,
          mediaSrc: ad.mediaSrc,
          title: text.title || '',
          subtitle: text.subtitle || ''
        });
      });
    });

    res.json(allSlides);
  });
});






// Update advertisement
app.put('/api/advertisements/:id', (req, res) => {
  const { id } = req.params;
  const { texts, mediaType, mediaSrc, visible } = req.body;

  if (!texts || !mediaType || !mediaSrc) {
    return res.status(400).json({ error: 'texts, mediaType, and mediaSrc are required' });
  }

  const textsJson = typeof texts === 'string' ? texts : JSON.stringify(texts);

  db.query(
    'UPDATE advertisement SET texts = ?, mediaType = ?, mediaSrc = ?, visible = ? WHERE id = ?',
    [textsJson, mediaType, mediaSrc, visible ? 1 : 0, id],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Failed to update advertisement' });
      if (result.affectedRows === 0) return res.status(404).json({ error: 'Advertisement not found' });
      db.query('SELECT * FROM advertisement WHERE id = ?', [id], (err2, updatedAds) => {
        if (err2) return res.status(500).json({ error: 'Database error' });
        const ad = updatedAds[0];
        ad.texts = typeof ad.texts === 'string' ? JSON.parse(ad.texts) : ad.texts;
        res.json(ad);
      });
    }
  );
});

// Delete advertisement
app.delete('/api/advertisements/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM advertisement WHERE id = ?', [id], (err, result) => {
    if (err) return res.status(500).json({ error: 'Failed to delete advertisement' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Advertisement not found' });
    res.json({ success: true });
  });
});


// Get all featured cars
app.get('/api/featured_cars', (req, res) => {
  db.query('SELECT * FROM featured_cars', (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    const cars = results.map(c => ({
      ...c,
      images: typeof c.images === 'string' ? JSON.parse(c.images) : c.images
    }));
    res.json(cars);
  });
});

// Get featured car by ID
app.get('/api/featured_cars/:id', (req, res) => {
  db.query('SELECT * FROM featured_cars WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (!results.length) return res.status(404).json({ error: 'Car not found' });
    const car = results[0];
    car.images = typeof car.images === 'string' ? JSON.parse(car.images) : car.images;
    res.json(car);
  });
});

// Create a new featured car
app.post('/api/featured_cars', (req, res) => {
  const { title, brand, images, price, seats, transmission, fuel, fueltype } = req.body;
  if (!title || !brand || !images) return res.status(400).json({ error: 'Missing required fields' });
  db.query(
    'INSERT INTO featured_cars (title, brand, images, price, seats, transmission, fuel, fueltype) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [title, brand, JSON.stringify(images), price, seats, transmission, fuel, fueltype],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Insert failed' });
      // Return the newly created car
      db.query('SELECT * FROM featured_cars WHERE id = ?', [result.insertId], (err2, results2) => {
        if (err2) return res.status(500).json({ error: 'Fetch after insert failed' });
        const car = results2[0];
        car.images = JSON.parse(car.images);
        res.status(201).json(car);
      });
    }
  );
});

// Update featured car
app.put('/api/featured_cars/:id', (req, res) => {
  const { title, brand, images, price, seats, transmission, fuel, fueltype } = req.body;
  db.query(
    'UPDATE featured_cars SET title=?, brand=?, images=?, price=?, seats=?, transmission=?, fuel=?, fueltype=? WHERE id=?',
    [title, brand, JSON.stringify(images), price, seats, transmission, fuel, fueltype, req.params.id],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Update failed' });
      if (!result.affectedRows) return res.status(404).json({ error: 'Car not found' });
      db.query('SELECT * FROM featured_cars WHERE id = ?', [req.params.id], (err2, results2) => {
        if (err2) return res.status(500).json({ error: 'Fetch after update failed' });
        const car = results2[0];
        car.images = JSON.parse(car.images);
        res.json(car);
      });
    }
  );
});

// Delete featured car
app.delete('/api/featured_cars/:id', (req, res) => {
  db.query('DELETE FROM featured_cars WHERE id = ?', [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: 'Delete failed' });
    if (!result.affectedRows) return res.status(404).json({ error: 'Car not found' });
    res.json({ success: true });
  });
});

// Route to get all "about us" records
app.get('/api/about-us', (req, res) => {
  db.query('SELECT * FROM about_us', (err, results) => {
    if (err) {
      console.error('Error fetching data:', err);
      return res.status(500).json({ error: 'Failed to retrieve records' });
    }
    res.json(results);
  });
});

// Route to insert a new record into the "about_us" table
app.post('/api/about-us', (req, res) => {
  const { category, title, content } = req.body; // Assuming request body has category, title, and content

  if (!category || !title || !content) {
    return res.status(400).json({ error: 'Category, title, and content are required' });
  }

  const query = 'INSERT INTO about_us (category, title, content) VALUES (?, ?, ?)';
  db.query(query, [category, title, content], (err, results) => {
    if (err) {
      console.error('Error inserting data:', err);
      return res.status(500).json({ error: 'Failed to insert record' });
    }
    res.status(201).json({ message: 'Record added successfully', id: results.insertId });
  });
});

// Route to update a record in the "about_us" table by ID
app.put('/api/about-us/:id', (req, res) => {
  const { id } = req.params;
  const { category, title, content } = req.body;

  if (!category || !title || !content) {
    return res.status(400).json({ error: 'Category, title, and content are required' });
  }

  const query = 'UPDATE about_us SET category = ?, title = ?, content = ? WHERE id = ?';
  db.query(query, [category, title, content, id], (err, results) => {
    if (err) {
      console.error('Error updating record:', err);
      return res.status(500).json({ error: 'Failed to update record' });
    }

    if (results.affectedRows === 0) {
      return res.status(404).json({ error: 'Record not found' });
    }

    res.json({ message: 'Record updated successfully' });
  });
});

// Route to delete a record from the "about_us" table by ID
app.delete('/api/about-us/:id', (req, res) => {
  const { id } = req.params;

  const query = 'DELETE FROM about_us WHERE id = ?';
  db.query(query, [id], (err, results) => {
    if (err) {
      console.error('Error deleting record:', err);
      return res.status(500).json({ error: 'Failed to delete record' });
    }

    if (results.affectedRows === 0) {
      return res.status(404).json({ error: 'Record not found' });
    }

    res.json({ message: 'Record deleted successfully' });
  });
});

// Get all driver details (province + price per day)
app.get('/api/driver-details', (req, res) => {
  db.query('SELECT * FROM driver_details', (err, results) => {
    if (err) {
      console.error('Error fetching driver details:', err);
      return res.status(500).json({ error: 'Failed to retrieve driver details' });
    }
    res.json(results);
  });
});

// Add new driver details
app.post('/api/driver-details', (req, res) => {
  const { province, price_per_day } = req.body;
  if (!province || !price_per_day) {
    return res.status(400).json({ error: "Province and price_per_day are required" });
  }
  const query = 'INSERT INTO driver_details (province, price_per_day) VALUES (?, ?)';
  db.query(query, [province, price_per_day], (err, results) => {
    if (err) {
      console.error('Error inserting driver details:', err);
      return res.status(500).json({ error: 'Failed to add driver details' });
    }
    res.status(201).json({ message: 'Driver added successfully', id: results.insertId });
  });
});

// Update driver details
app.put('/api/driver-details/:id', (req, res) => {
  const { id } = req.params;
  const { province, price_per_day } = req.body;
  if (!province || !price_per_day) {
    return res.status(400).json({ error: "Province and price_per_day are required" });
  }
  const query = 'UPDATE driver_details SET province = ?, price_per_day = ? WHERE id = ?';
  db.query(query, [province, price_per_day, id], (err, results) => {
    if (err) {
      console.error('Error updating driver details:', err);
      return res.status(500).json({ error: 'Failed to update driver details' });
    }
    if (results.affectedRows === 0) {
      return res.status(404).json({ error: 'Driver not found' });
    }
    res.json({ message: 'Driver updated successfully' });
  });
});

// Delete driver details
app.delete('/api/driver-details/:id', (req, res) => {
  const { id } = req.params;
  const query = 'DELETE FROM driver_details WHERE id = ?';
  db.query(query, [id], (err, results) => {
    if (err) {
      console.error('Error deleting driver details:', err);
      return res.status(500).json({ error: 'Failed to delete driver details' });
    }
    if (results.affectedRows === 0) {
      return res.status(404).json({ error: 'Driver not found' });
    }
    res.json({ message: 'Driver deleted successfully' });
  });
});

app.get('/api/tour-guide', (req, res) => {
  const query = 'SELECT * FROM tour_guide ORDER BY created_at DESC';
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching tour guide data:', err);
      return res.status(500).json({ error: 'Failed to fetch data' });
    }
    res.json(results);
  });
});


// Route to insert a new tour guide request
app.post('/api/tour-guide', (req, res) => {
  const {
    fullName,
    email,
    phone,
    numberOfPeople,
    startDate,
    endDate,
    specialRequests
  } = req.body;

  if (!fullName || !email || !phone || !numberOfPeople || !startDate || !endDate) {
    return res.status(400).json({ error: 'All required fields must be provided.' });
  }

  const query = `
    INSERT INTO tour_guide 
      (full_name, email, phone, number_of_people, start_date, end_date, special_requests)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    query,
    [fullName, email, phone, numberOfPeople, startDate, endDate, specialRequests || null],
    (err, result) => {
      if (err) {
        console.error('Database insertion error:', err);
        return res.status(500).json({ error: 'Failed to submit request' });
      }
      res.status(201).json({ message: 'Tour guide request submitted', id: result.insertId });
    }
  );
});
app.put('/api/tour-guide/:id', (req, res) => {
  const { id } = req.params;
  const {
    fullName,
    email,
    phone,
    numberOfPeople,
    startDate,
    endDate,
    specialRequests
  } = req.body;

  const query = `
    UPDATE tour_guide 
    SET full_name = ?, email = ?, phone = ?, number_of_people = ?, 
        start_date = ?, end_date = ?, special_requests = ?
    WHERE id = ?
  `;

  db.query(
    query,
    [fullName, email, phone, numberOfPeople, startDate, endDate, specialRequests, id],
    (err) => {
      if (err) {
        console.error('Update error:', err);
        return res.status(500).json({ error: 'Failed to update record' });
      }
      res.json({ message: 'Tour guide request updated' });
    }
  );
});

app.delete('/api/tour-guide/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM tour_guide WHERE id = ?', [id], (err) => {
    if (err) {
      console.error('Deletion error:', err);
      return res.status(500).json({ error: 'Failed to delete record' });
    }
    res.json({ message: 'Tour guide request deleted' });
  });
});





// GET all driver support requests
app.get('/api/driver-support/', (req, res) => {
  const sql = 'SELECT * FROM driver_support ORDER BY created_at DESC';
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching support requests:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    res.json(results);
  });
});

// POST - Insert Driver Support Request
app.post('/api/driver-support', (req, res) => {
  const {
    fullName,
    phone,
    pickupLocation,
    destination,
    pickupTime,
    returnTime,
    purpose,
    purposeType,
    selectedItems,
    totalPrice
  } = req.body;

  if (!fullName || !phone || !pickupLocation || !destination || !pickupTime || !returnTime) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const provincesString = JSON.stringify(selectedItems || []);

  const sql = `
    INSERT INTO driver_support 
    (full_name, phone, pickup_location, destination, pickup_time, return_time, purpose, purpose_type, selected_provinces, total_price, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
  `;

  db.query(
    sql,
    [
      fullName,
      phone,
      pickupLocation,
      destination,
      new Date(pickupTime).toISOString().slice(0, 19).replace('T', ' '),
      new Date(returnTime).toISOString().slice(0, 19).replace('T', ' '),
      purpose || '',
      purposeType || '',
      provincesString,
      totalPrice || 0
    ],
    (err, results) => {
      if (err) {
        console.error('Error inserting support request:', err);
        return res.status(500).json({ error: 'Internal server error' });
      }
      res.status(201).json({ message: 'Request saved successfully', id: results.insertId });
    }
  );
});

// PUT - Update Existing Driver Support Request
app.put('/api/driver-support/:id', (req, res) => {
  const {
    full_name,
    phone,
    pickup_location,
    destination,
    pickup_time,
    return_time,
    purpose,
    purpose_type,
    selected_provinces,
    total_price
  } = req.body;

  const pickupTimeFormatted = new Date(pickup_time).toISOString().slice(0, 19).replace('T', ' ');
  const returnTimeFormatted = new Date(return_time).toISOString().slice(0, 19).replace('T', ' ');
  const provincesString = JSON.stringify(selected_provinces);

  const query = `
    UPDATE driver_support
    SET full_name = ?, phone = ?, pickup_location = ?, destination = ?, pickup_time = ?, return_time = ?, purpose = ?, purpose_type = ?, selected_provinces = ?, total_price = ?
    WHERE id = ?
  `;

  db.query(
    query,
    [
      full_name,
      phone,
      pickup_location,
      destination,
      pickupTimeFormatted,
      returnTimeFormatted,
      purpose || '',
      purpose_type || '',
      provincesString,
      total_price || 0,
      req.params.id
    ],
    (err, result) => {
      if (err) {
        console.error('Update error:', err);
        return res.status(500).json({ error: 'Failed to update request' });
      }
      res.json({ message: 'Request updated successfully' });
    }
  );
});



// DELETE - Remove a driver support request
app.delete('/api/driver-support/:id', (req, res) => {
  const query = `DELETE FROM driver_support WHERE id = ?`;

  db.query(query, [req.params.id], (err, result) => {
    if (err) {
      console.error('Delete error:', err);
      return res.status(500).json({ error: 'Failed to delete request' });
    }
    res.json({ message: 'Request deleted successfully' });
  });
});


// Route to get booking details by booking number
app.get('/api/booking/:booking_number', (req, res) => {
  const bookingNumber = req.params.booking_number;

  const query = 'SELECT * FROM car_rental_transactions WHERE booking_number = ?';
  db.query(query, [bookingNumber], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Error querying the database', error: err });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    res.json(results[0]); // Return the first result (there should be only one)
  });
});
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});