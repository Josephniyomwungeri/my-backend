import React, { useState } from 'react';
import './Settings.css';
import { Link } from 'react-router-dom';
import AdminDashboard from './admindashboard';

const SettingsPage = () => {
  const [brightness, setBrightness] = useState(100);

  const [modeEnabled, setModeEnabled] = useState(true);
  const [autoApprove, setAutoApprove] = useState(false);
  const [sameDayReturn, setSameDayReturn] = useState(true);
  const [whatsappNotify, setWhatsappNotify] = useState(true);
  const [emailNotify, setEmailNotify] = useState(true);
  const [discountMode, setDiscountMode] = useState(false);
  const [lateReturnAlerts, setLateReturnAlerts] = useState(true);
  const [autoSyncAvailability, setAutoSyncAvailability] = useState(true);
  const [paymentReminders, setPaymentReminders] = useState(true);

  return (
    <>
      <AdminDashboard />

      <div className="container" id="settings" style={{ filter: `brightness(${brightness}%)` }}>
        
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
          <div>
            <h3 className="fw-bold">Settings</h3>
            <p className="text-muted">
              Go to the center for the best help.{' '}
              <Link to="/admin-dashboard" className="link-primary fw-medium">
                Go to admin
              </Link>
            </p>
          </div>
          <div className="fs-3">⋯</div>
        </div>

        {/* Settings Grid */}
        <div className="row g-3">
          <SettingSwitch
            label="Maintenance Mode"
            desc="Put website under maintenance"
            enabled={modeEnabled}
            setEnabled={setModeEnabled}
          />
          <SettingSwitch
            label="Auto Approve Bookings"
            desc="Automatically approve new bookings"
            enabled={autoApprove}
            setEnabled={setAutoApprove}
          />
          <SettingSwitch
            label="Allow Same Day Returns"
            desc="Let customers return cars the same day"
            enabled={sameDayReturn}
            setEnabled={setSameDayReturn}
          />
          <SettingSwitch
            label="Enable WhatsApp Notifications"
            desc="Send booking confirmations via WhatsApp"
            enabled={whatsappNotify}
            setEnabled={setWhatsappNotify}
          />
          <SettingSwitch
            label="Enable Email Notifications"
            desc="Send booking updates via email"
            enabled={emailNotify}
            setEnabled={setEmailNotify}
          />
          <SettingSwitch
            label="Enable Discount Mode"
            desc="Activate seasonal discounts"
            enabled={discountMode}
            setEnabled={setDiscountMode}
          />
          <SettingSwitch
            label="Late Return Alerts"
            desc="Notify admin when cars are returned late"
            enabled={lateReturnAlerts}
            setEnabled={setLateReturnAlerts}
          />
          <SettingSwitch
            label="Auto-Sync Car Availability"
            desc="Update availability after every booking"
            enabled={autoSyncAvailability}
            setEnabled={setAutoSyncAvailability}
          />
          <SettingSwitch
            label="Enable Payment Reminders"
            desc="Remind customers of unpaid bookings"
            enabled={paymentReminders}
            setEnabled={setPaymentReminders}
          />
        </div>
      </div>
    </>
  );
};

// Setting Card Component
const SettingSwitch = ({ label, desc, enabled, setEnabled }) => (
  <div className="col-12 col-sm-6 col-lg-4">
    <div className="setting-tile d-flex justify-content-between align-items-center p-3 border rounded shadow-sm h-100">
      <div>
        <div className="fw-semibold">{label}</div>
        <div className="text-muted small">{desc}</div>
      </div>
      <div className="form-check form-switch ms-2">
        <input
          className="form-check-input"
          type="checkbox"
          checked={enabled}
          onChange={() => setEnabled(!enabled)}
        />
      </div>
    </div>
  </div>
);

export default SettingsPage;
