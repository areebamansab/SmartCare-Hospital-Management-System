
import "./FormInput.css";

function FormInput({
  label,
  type = "text",
  name,
  value,
  onChange,
  placeholder,
  required = false,
  error,
  disabled = false
}) {
  const errorId = `${name}-error`;

  return (
    <div className="form-group">
      {label && (
        <label htmlFor={name} className="form-label">
          {label}
          {required && (
            <span className="required-star"> *</span>
          )}
        </label>
      )}

      <input
        id={name}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={
          error
            ? "form-input input-error"
            : "form-input"
        }
      />

      {error && (
        <small
          id={errorId}
          className="form-error"
          role="alert"
        >
          {error}
        </small>
      )}
    </div>
  );
}

export default FormInput;
