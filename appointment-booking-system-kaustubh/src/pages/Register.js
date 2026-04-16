import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [dob, setDob] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const calculateAge = (dob) => {
    const birth = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();

    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setError("");

    // PHONE VALIDATION
    if (phone.length !== 10) {
      setError("Phone number must be exactly 10 digits");
      return;
    }

    // AGE VALIDATION
    const age = calculateAge(dob);
    if (age < 18) {
      setError("Registration not allowed for users under 18");
      return;
    }

    // PASSWORD VALIDATION
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    // CONFIRM PASSWORD
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    // EMAIL CHECK
    const existingUser = JSON.parse(localStorage.getItem("user"));
    if (existingUser && existingUser.email === email) {
      setError("Email already registered");
      return;
    }

    const userData = {
      name,
      email,
      phone,
      gender,
      dob,
      age,
      password,
    };

    localStorage.setItem("user", JSON.stringify(userData));

    alert("✅ Registered Successfully");

    navigate("/login");
  };

  return (
    <div className="main-bg d-flex justify-content-center align-items-center">

      <div className="card p-4 shadow-lg premium-card">
        
        <h2 className="text-center text-primary mb-4">Create Account</h2>

        <form onSubmit={handleRegister}>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="alert alert-danger py-2 text-center">
              {error}
            </div>
          )}

          {/* NAME */}
          <div className="mb-3">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* EMAIL */}
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* PHONE */}
          <div className="mb-3">
            <label className="form-label">Phone Number</label>
            <input
              type="tel"
              className="form-control"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
              maxLength={10}
              required
            />
          </div>

          {/* GENDER */}
          <div className="mb-3">
            <label className="form-label">Gender</label>
            <select
              className="form-control"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              required
            >
              <option value="">Select Gender</option>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>

          {/* DOB */}
          <div className="mb-3">
            <label className="form-label">Date of Birth</label>
            <input
              type="date"
              className="form-control"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              required
            />
          </div>

          {/* PASSWORD */}
          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type={showPassword ? "text" : "password"}
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {/* CONFIRM PASSWORD */}
          <div className="mb-3">
            <label className="form-label">Confirm Password</label>
            <input
              type={showPassword ? "text" : "password"}
              className="form-control"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          {/* SHOW PASSWORD */}
          <div className="mb-3">
            <input
              type="checkbox"
              onChange={() => setShowPassword(!showPassword)}
            />{" "}
            Show Password
          </div>

          <button className="btn btn-primary w-100">
            Register
          </button>

        </form>

      </div>

    </div>
  );
}

export default Register;