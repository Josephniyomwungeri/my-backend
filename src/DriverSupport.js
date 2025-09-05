import React, { useState, useEffect } from 'react';
import Header from './Header';

// Confirmation Modal Component
const ConfirmationModal = ({ show, onClose, onConfirm, data, isLoading }) => {
  if (!show) return null;

  return (
    <div
      className="modal fade show"
      style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}
      tabIndex="-1"
      aria-modal="true"
      role="dialog"
    >
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content border-2 border-success">
          <div className="modal-header bg-success text-white">
            <h5 className="modal-title">Confirm Your Request</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <p className="fw-semibold">Please review your information before submitting:</p>
            <div className="row">
              {/* Personal Info */}
              <div className="col-md-6">
                <div className="card mb-3 border-success">
                  <div className="card-header bg-success bg-opacity-10 text-success fw-bold">
                    Personal Information
                  </div>
                  <div className="card-body">
                    <p><strong>Name:</strong> {data.fullName}</p>
                    <p><strong>Phone:</strong> {data.phone}</p>
                  </div>
                </div>

                <div className="card mb-3 border-success">
                  <div className="card-header bg-success bg-opacity-10 text-success fw-bold">
                    Trip Details
                  </div>
                  <div className="card-body">
                    <p><strong>Pickup Location:</strong> {data.pickupLocation}</p>
                    <p><strong>Destination:</strong> {data.destination}</p>
                    <p><strong>Purpose:</strong> {data.purpose || 'Not specified'}</p>
                  </div>
                </div>
              </div>

              {/* Timing & Provinces */}
              <div className="col-md-6">
                <div className="card mb-3 border-success">
                  <div className="card-header bg-success bg-opacity-10 text-success fw-bold">
                    Timing
                  </div>
                  <div className="card-body">
                    <p><strong>Pickup Time:</strong> {new Date(data.pickupTime).toLocaleString()}</p>
                    <p><strong>Return Time:</strong> {new Date(data.returnTime).toLocaleString()}</p>
                  </div>
                </div>

                <div className="card mb-3 border-success">
                  <div className="card-header bg-success bg-opacity-10 text-success fw-bold">
                    Provinces & Pricing
                  </div>
                  <div className="card-body">
                    <p><strong>Selected Provinces:</strong> {data.selectedItems.map(item => `${item.province} (${item.brand})`).join(', ')}</p>
                    <p className="fw-bold fs-5 text-success"><strong>Total Price:</strong> {data.totalPrice.toLocaleString()} RWF</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={isLoading}>Cancel</button>
            <button type="button" className="btn btn-success px-4" onClick={onConfirm} disabled={isLoading}>
              {isLoading ? (<><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Submitting...</>) : 'Confirm Request'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const DriverSupport = () => {
  const [hover, setHover] = useState(false);
  const [provincesList, setProvincesList] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]); // Array of {province, brand}

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    pickupLocation: '',
    destination: '',
    pickupTime: '',
    returnTime: '',
    purpose: '',
    purposeType: '',
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [isLoadingProvinces, setIsLoadingProvinces] = useState(true);

  // Initialize pickupTime and returnTime and fetch provinces on mount
  useEffect(() => {
    const now = new Date();
    const formattedNow = now.toISOString().slice(0, 16); // YYYY-MM-DDTHH:mm
    const returnLater = new Date(now.getTime() + 60 * 60 * 1000).toISOString().slice(0, 16);

    setFormData((prev) => ({
      ...prev,
      pickupTime: formattedNow,
      returnTime: returnLater,
    }));

    fetchProvinces();
  }, []);

  const fetchProvinces = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/driver-details');
      if (!response.ok) throw new Error('Failed to fetch provinces');
      const data = await response.json();
      setProvincesList(data);
    } catch (error) {
      console.error('Error fetching provinces:', error);
    } finally {
      setIsLoadingProvinces(false);
    }
  };

  // Unique provinces for selection dropdown
  const uniqueProvinces = [...new Set(provincesList.map((item) => item.province))];

  // Brands filtered by province
  const filteredBrands = (province) =>
    [...new Set(provincesList.filter((p) => p.province === province).map((p) => p.brand))];

  // Temporary selections for province and brand before adding
  const [tempProvince, setTempProvince] = useState('');
  const [tempBrand, setTempBrand] = useState('');

  // Add selected province-brand combo to selectedItems if not duplicate
  const addSelectedItem = () => {
    if (!tempProvince || !tempBrand) {
      alert('Please select both province and brand.');
      return;
    }

    const exists = selectedItems.some(
      (item) => item.province === tempProvince && item.brand === tempBrand
    );
    if (exists) {
      alert('This province and brand combo is already selected.');
      return;
    }

    setSelectedItems([...selectedItems, { province: tempProvince, brand: tempBrand }]);
    setTempProvince('');
    setTempBrand('');
  };

  // Remove selected province-brand combo
  const removeSelectedItem = (province, brand) => {
    setSelectedItems(
      selectedItems.filter((item) => !(item.province === province && item.brand === brand))
    );
  };

  // Calculate total price based on selected province-brand combos
  const totalPrice = selectedItems.reduce((sum, { province, brand }) => {
    const found = provincesList.find(
      (p) => p.province === province && p.brand === brand
    );
    return sum + (found ? found.price_per_day : 0);
  }, 0);

  // Validate form fields and selections
  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim())
      newErrors.fullName = 'Full Name is required';
    else if (formData.fullName.trim().length < 2)
      newErrors.fullName = 'Full Name must be at least 2 characters';

    if (!formData.phone.trim())
      newErrors.phone = 'Phone Number is required';
    else if (
      !/^(\+\d{1,3}[- ]?)?\d{10}$/.test(formData.phone.replace(/\s/g, ''))
    )
      newErrors.phone = 'Invalid phone number format';

    if (!formData.pickupLocation.trim())
      newErrors.pickupLocation = 'Pickup Location is required';

    if (!formData.destination.trim())
      newErrors.destination = 'Destination is required';

    if (!formData.pickupTime.trim())
      newErrors.pickupTime = 'Pickup Time is required';
    else if (new Date(formData.pickupTime) < new Date())
      newErrors.pickupTime = 'Pickup time must be in the future';

    if (!formData.returnTime.trim())
      newErrors.returnTime = 'Return Time is required';
    else if (new Date(formData.returnTime) <= new Date(formData.pickupTime))
      newErrors.returnTime = 'Return time must be after pickup time';

    if (selectedItems.length === 0)
      newErrors.provinces = 'Please select at least one province and brand combo';

    return newErrors;
  };

  // Scroll to first invalid input field after validation error
  const scrollToFirstError = (errorKeys) => {
    if (!errorKeys.length) return;
    const fieldName = errorKeys[0];
    const el = document.querySelector(`[name="${fieldName}"]`);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.focus();
    }
  };

  // Handle form submission (show modal if valid)
  const handleSubmit = (e) => {
    e.preventDefault();

    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length === 0) {
      setErrors({});
      setShowModal(true);
    } else {
      setErrors(validationErrors);
      scrollToFirstError(Object.keys(validationErrors));
    }
  };

  // Confirm final submission
  const handleConfirm = async () => {
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:3001/api/driver-support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          selectedItems,
          totalPrice,
        }),
      });

      if (!response.ok) throw new Error('Submission failed');

      setSubmissionSuccess(true);
      handleReset();
    } catch (error) {
      alert('Submission failed. Please try again.');
      console.error(error);
    } finally {
      setIsLoading(false);
      setShowModal(false);
      setTimeout(() => setSubmissionSuccess(false), 5000);
    }
  };

  // Reset form to initial state
  const handleReset = () => {
    const now = new Date();
    const formattedNow = now.toISOString().slice(0, 16);
    const returnLater = new Date(now.getTime() + 60 * 60 * 1000)
      .toISOString()
      .slice(0, 16);

    setFormData({
      fullName: '',
      phone: '',
      pickupLocation: '',
      destination: '',
      pickupTime: formattedNow,
      returnTime: returnLater,
      purpose: '',
      purposeType: '',
    });
    setSelectedItems([]);
    setErrors({});
    setTempProvince('');
    setTempBrand('');
  };

  // For labeling inputs nicely (camelCase to readable)
  const formatLabel = (str) =>
    str
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (s) => s.toUpperCase());

  // Form fields to render
  const fields = [
    'fullName',
    'phone',
    'pickupLocation',
    'destination',
  ];

  return (
    <>
      <Header />
      <main className="container mt-4" style={{ minHeight: 'calc(100vh - 88px)' }}>
        <h1 className="mb-4 text-success text-opacity-75 text-center">Driver Support</h1>

        {submissionSuccess && (
          <div className="alert alert-success" role="alert">
            Your request has been successfully submitted!
          </div>
        )}
       <div style={{ display: 'flex', justifyContent: 'center' }}>

        <form onSubmit={handleSubmit} noValidate 
         style={{
          width: 520,
          border: '2px solid #025e36',
          borderRadius: '8px',  // optional, for rounded corners
          padding: '20px',       // optional, for some inner spacing
          boxSizing: 'border-box' // ensures padding is included in width
        }}
        >
          <div className="row gy-3">
            {/* Personal Info Fields */}
            {fields.map((field) => (
              <div className="col-md-6" key={field}>
                <label htmlFor={field} className="form-label fw-semibold">
                  {formatLabel(field)}{' '}
                  {errors[field] && <span className="text-danger ms-1">*</span>}
                </label>
                <input
                  type="text"
                  id={field}
                  name={field}
                  className={`form-control border-2 ${errors[field] ? 'is-invalid border-danger' : 'border-success-subtle'}`}
                  placeholder={`Enter your ${formatLabel(field).toLowerCase()}`}
                  value={formData[field]}
                  onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                  aria-invalid={!!errors[field]}
                  aria-describedby={`${field}Help`}
                />
                {errors[field] && <div className="invalid-feedback">{errors[field]}</div>}
              </div>
            ))}

            {/* Pickup Time */}
            <div className="col-md-6">
              <label htmlFor="pickupTime" className="form-label fw-semibold">
                Pickup Time{' '}
                {errors.pickupTime && <span className="text-danger ms-1">*</span>}
              </label>
              <input
                type="datetime-local"
                id="pickupTime"
                name="pickupTime"
                className={`form-control border-2 ${errors.pickupTime ? 'is-invalid border-danger' : 'border-success-subtle'}`}
                value={formData.pickupTime}
                onChange={(e) => setFormData({ ...formData, pickupTime: e.target.value })}
                aria-invalid={!!errors.pickupTime}
                aria-describedby="pickupTimeHelp"
                min={new Date().toISOString().slice(0, 16)}
              />
              {errors.pickupTime && <div className="invalid-feedback">{errors.pickupTime}</div>}
            </div>

            {/* Return Time */}
            <div className="col-md-6">
              <label htmlFor="returnTime" className="form-label fw-semibold">
                Return Time{' '}
                {errors.returnTime && <span className="text-danger ms-1">*</span>}
              </label>
              <input
                type="datetime-local"
                id="returnTime"
                name="returnTime"
                className={`form-control border-2 ${errors.returnTime ? 'is-invalid border-danger' : 'border-success-subtle'}`}
                value={formData.returnTime}
                onChange={(e) => setFormData({ ...formData, returnTime: e.target.value })}
                aria-invalid={!!errors.returnTime}
                aria-describedby="returnTimeHelp"
                min={formData.pickupTime}
              />
              {errors.returnTime && <div className="invalid-feedback">{errors.returnTime}</div>}
            </div>

            {/* Purpose */}
            <div className="col-12">
              <label htmlFor="purposeType" className="form-label fw-semibold">
                Purpose Type
              </label>
              <select
                id="purposeType"
                name="purposeType"
                className="form-select border-2 border-success-subtle"
                value={formData.purposeType}
                onChange={(e) => {
                  const value = e.target.value;
                  setFormData({ ...formData, purposeType: value, purpose: value === 'Other' ? '' : formData.purpose });
                }}
              >
                <option value="" disabled>Select Purpose</option>
                <option value="Business">Business</option>
                <option value="Trip">Trip</option>
                <option value="Wedding">Wedding</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="col-12">
              <label htmlFor="purpose" className="form-label fw-semibold">
                Purpose Details
              </label>
              <textarea
                id="purpose"
                name="purpose"
                rows={3}
                className="form-control border-2 border-success-subtle"
                placeholder="Optional purpose of the trip"
                value={formData.purpose}
                onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
              ></textarea>
            </div>

            {/* Province & Brand Selection */}
            <div className="col-12">
              <label className="form-label fw-semibold">
                Select Province and Brand{' '}
                {errors.provinces && <span className="text-danger ms-1">*</span>}
              </label>

              <div className="row gy-2 align-items-center">
                <div className="col-md-5">
                  <select
                    className={`form-select border-2 ${errors.provinces ? 'is-invalid border-danger' : 'border-success-subtle'}`}
                    value={tempProvince}
                    onChange={(e) => {
                      setTempProvince(e.target.value);
                      setTempBrand('');
                    }}
                  >
                    <option value="">Select Province</option>
                    {uniqueProvinces.map((prov) => (
                      <option key={prov} value={prov}>
                        {prov}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-5">
                  <select
                    className={`form-select border-2 ${errors.provinces ? 'is-invalid border-danger' : 'border-success-subtle'}`}
                    value={tempBrand}
                    onChange={(e) => setTempBrand(e.target.value)}
                    disabled={!tempProvince}
                  >
                    <option value="">Select Brand</option>
                    {tempProvince && filteredBrands(tempProvince).map((brand) => (
                      <option key={brand} value={brand}>
                        {brand}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-2">
                  <button
                    type="button"
                    className="btn btn-success w-100"
                    onClick={addSelectedItem}
                    disabled={!tempProvince || !tempBrand}
                  >
                    Add
                  </button>
                </div>
              </div>

              {errors.provinces && <div className="invalid-feedback d-block">{errors.provinces}</div>}

              {/* Display selected province-brand combos */}
              <div className="mt-3">
                {selectedItems.length === 0 ? (
                  <p>No provinces and brands selected yet.</p>
                ) : (
                  <ul className="list-group">
                    {selectedItems.map(({ province, brand }) => (
                      <li key={`${province}-${brand}`} className="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                          <strong>{province}</strong> - {brand} (
                          {provincesList.find((p) => p.province === province && p.brand === brand)?.price_per_day.toLocaleString()}{' '}
                          RWF/day)
                        </div>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          aria-label={`Remove ${province} - ${brand}`}
                          onClick={() => removeSelectedItem(province, brand)}
                        >
                          &times;
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Total Price */}
            <div className="col-12 mt-3">
              <h4 className="text-success fw-bold">
                Total Price: {totalPrice.toLocaleString()} RWF
              </h4>
            </div>

            {/* Submit and Reset Buttons */}
            <div className="col-12 mt-4 d-flex justify-content-center gap-3">
              <button type="submit" className="btn btn-success px-4" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Sending...
                  </>
                ) : (
                  'Send Request'
                )}
              </button>
              <button type="button" className="btn btn-outline-success px-4" onClick={handleReset} disabled={isLoading}>
                Reset
              </button>
            </div>
          </div>
        </form>
        </div>

        {/* Confirmation Modal */}
        <ConfirmationModal
          show={showModal}
          onClose={() => setShowModal(false)}
          onConfirm={handleConfirm}
          data={{ ...formData, selectedItems, totalPrice }}
          isLoading={isLoading}
        />
      </main>
    </>
  );
};

export default DriverSupport;
