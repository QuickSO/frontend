import React from "react";
import { Route } from "react-router-dom";

import Login from "../pages/Login";
// import Register from "../pages/Register";

export const register = (props) => {
  return (
    <>
      <Route path="/login" element={<Login />} />
      {/* <Route path="/register" element={<Register />} /> */}
    </>
  );
};
