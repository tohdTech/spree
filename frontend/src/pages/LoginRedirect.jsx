import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "../endpoints/auth";

export default function LoginRedirect() {
  const navigate = useNavigate();
  useEffect(() => {
    getCurrentUser().then(user => {
      if (user.is_staff) {
        navigate("/admin/dashboard");
      } else {
        navigate("/");
      }
    }).catch(() => navigate("/login"));
  }, [navigate]);
  return <div>Redirecting...</div>;
}
