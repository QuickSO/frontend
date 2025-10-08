import React from "react";
import { Route } from "react-router-dom";
import { UserTypeList, UserTypeAdd, UserTypeEdit } from "../pages/UserTypes";

export const register = (props) => {
  const basePath = "user-types";

  return (
    <>
      <Route path={basePath} element={<UserTypeList />} exact={true} />
      <Route path={`${basePath}/add`} element={<UserTypeAdd />} />
      <Route path={`${basePath}/edit/:id`} element={<UserTypeEdit />} />
    </>
  );
};
