import React from "react";
import { Route } from "react-router-dom";
import { NewFormList, NewFormAdd, NewFormEdit, NewFormReport } from "../pages/NewForm";

export const register = (props) => {
  const basePath = "new-forms"; // this matches config.js → slugs.plural

  return (
    <>
      <Route path={basePath} element={<NewFormList />} exact={true} />
      <Route path={`${basePath}/add`} element={<NewFormAdd />} />
      <Route path={`${basePath}/edit/:id`} element={<NewFormEdit />} />
      <Route path={`${basePath}-report`} element={<NewFormReport />} />
    </>
  );
};
