import React from "react";
import { BrowserRouter, Routes, Route} from "react-router-dom";
import Home from "./Home";
import Footer from './Footer';
import AuthForm from "./AuthForm";
import 'bootstrap/dist/css/bootstrap.min.css';
import Contact from "./contact";
import Dashboard from "./AdminPanel/Dashboard";
import AboutUs from "./Aboutus";
import CarRental from "./CarRental";
import PageWithNews from "./News";
import Pricing from "./Pricing";
import DriverSupport from "./DriverSupport";
import BookingForm from "./BookingForm";
import PassengerListPage from "./AdminPanel/PassengersList";
import ManageProfile from "./AdminPanel/ManageProfile";
import NewsManagement from './AdminPanel/NewsManagement';
import AdvertisementManagement from "./AdminPanel/AdvertisementManagement";
import AdminCarBrandManagement from "./AdminPanel/AdminCarBrandManagement";
import FeaturedCarsManagement from "./AdminPanel/FeaturedCarsManagement";
import CarsManagement from "./AdminPanel/CarsManagement";
import BookingsPage from "./AdminPanel/BookingsPage";
import { LanguageProvider } from './context/LanguageContext';
import LanguageSelector from './components/LanguageSelector';

import Header from "./Header";
import TourGuideRequestForm from "./TourGuiderForm";
import OtherServices from "./AdminPanel/OtherServices";
import TrackBookings from "./TrackBookings";
import SettingsPage from "./AdminPanel/Settings";
import PassengerDashboard from "./PassengerDashboard";
import PassengerProfile from "./PassengerProfile";

import PassengerBookings from "./PassengerBookings";



 
function App() {
  return (
    <>
    <BrowserRouter>
      <LanguageProvider>
       
        
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<AuthForm />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="aboutus" element={<AboutUs />} />
          <Route path="car-for-rental" element={<CarRental />} />
          <Route path="/news" element={<PageWithNews />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/news/:id" element={<PageWithNews />} />
          <Route path="/driver-support" element={<DriverSupport />} />
          <Route path="/booking-form" element={<BookingForm />} />
          <Route path="/tour-guide" element={<TourGuideRequestForm />} />
          <Route path="/track-bookings" element={<TrackBookings />} />
          <Route path="/passenger-dashboard" element={<PassengerDashboard />} />
          <Route path="/passenger-profile" element={<PassengerProfile />} />
          <Route path="/passenger-bookings" element={<PassengerBookings />} />

          {/* admin dashboard routes */}
          <Route path="/admin-profile-management" element={<ManageProfile />} />
          <Route path="passenger-list" element={<PassengerListPage />} />
          <Route path="admin-dashboard" element={<Dashboard />} />
          <Route path="/manage-news" element={<NewsManagement />} />
          <Route path="/advertisement-management" element={<AdvertisementManagement />} />
          <Route path="/car-brand-management" element={<AdminCarBrandManagement />} />
          <Route path="/featured-cars" element={<FeaturedCarsManagement />} />
          <Route path="/cars-management" element={<CarsManagement />} />
          <Route path="/bookings-management" element={<BookingsPage />} />
          <Route path="/otherservices" element={<OtherServices />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>

        <Footer />
        
      </LanguageProvider>
    </BrowserRouter>
    </>
    
  );
}

export default App;
