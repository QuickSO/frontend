import React from "react";
import { Route } from "react-router-dom";
import {
  ManpowerList,
  ManpowerAdd,
  ManpowerEdit,
  ManpowerReport,
} from "../pages/Manpowers";

export const register = (props) => {
  const basePath = "manpowers";

  return (
    <>
      <Route path={basePath} element={<ManpowerList />} exact={true} />
      <Route path={`${basePath}/add`} element={<ManpowerAdd />} />
      <Route path={`${basePath}/edit/:id`} element={<ManpowerEdit />} />
      <Route path={`${basePath}-report`} element={<ManpowerReport />} />
    </>
  );
};
