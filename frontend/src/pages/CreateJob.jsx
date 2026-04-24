import { useNavigate } from "react-router-dom";
import { useState } from "react";
import API from "../utils/api";

export default function CreateJob() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [wage, setWage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async () => {
    try {
      await API.post("/jobs", {
        title,
        description,
        location,
        wage
      });
      navigate("/jobs");
    } catch (err) {
  console.log("FULL ERROR:", err);
  console.log("RESPONSE:", err.response);
  console.log("DATA:", err.response?.data);
  alert(err.response?.data?.message || "Error");
}
  };

  return (
    <div>
      <h2>Create Job</h2>

      <input
        placeholder="Title"
        onChange={(e) => setTitle(e.target.value)}
      />

      <input
        placeholder="Description"
        onChange={(e) => setDescription(e.target.value)}
      />

      <input
        placeholder="Location"
        onChange={(e) => setLocation(e.target.value)}
      />

      <input
        placeholder="Wage"
        onChange={(e) => setWage(e.target.value)}
      />

      <button onClick={handleSubmit}>Create</button>
    </div>
  );
}