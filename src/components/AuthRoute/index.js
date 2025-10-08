import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

const AuthRoute = () => {
  const { loggedIn } = useSelector((state) => state?.auth);

  return loggedIn ? <Outlet /> : <Navigate to="/login" />;
};

export default AuthRoute;
