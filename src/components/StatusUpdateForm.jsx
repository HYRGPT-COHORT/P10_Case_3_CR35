import { useState, useEffect } from 'react';
import { STATUS_OPTIONS } from '../constants/statusConstants';
import './StatusUpdateForm.css';

const normalizeStatus = (status) => {
  const value = String(status || '').trim().toUpperCase();
  if (value === 'TO_DO') return 'TODO';
  if (value === 'IN_PROGRESS') return 'DEVELOPMENT';
  return value;
};

export default function StatusUpdateForm({
  currentStatus,
  onStatusUpdate,
  isLoading = false
}) {
  const [selectedStatus, setSelectedStatus] = useState(normalizeStatus(currentStatus));
  const [hasChanged, setHasChanged] = useState(false);

  useEffect(() => {
    setSelectedStatus(normalizeStatus(currentStatus));
    setHasChanged(false);
  }, [currentStatus]);

  const handleStatusChange = (e) => {
    const newStatus = normalizeStatus(e.target.value);
    setSelectedStatus(newStatus);
    setHasChanged(newStatus !== normalizeStatus(currentStatus));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (hasChanged) {
      onStatusUpdate(selectedStatus);
    }
  };

  const isDisabled = !hasChanged || isLoading;

  return (
    <div className="status-update-form">
      <h3 className="status-update-form__title">Update Issue Status</h3>

      <form onSubmit={handleSubmit}>
        <div className="status-update-form__group">
          <label className="status-update-form__label">Change Status</label>
          <select
            className="status-update-form__select"
            value={selectedStatus}
            onChange={handleStatusChange}
            required
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={isDisabled}
          className={`status-update-form__btn ${
            isDisabled
              ? 'status-update-form__btn--disabled'
              : 'status-update-form__btn--active'
          }`}
        >
          {isLoading ? 'Saving...' : 'Save Updates'}
        </button>
      </form>
    </div>
  );
}