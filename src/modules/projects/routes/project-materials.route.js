import React from "react";
import { Route } from "react-router-dom";
import {
  ProjectMaterialList,
  ProjectMaterialAdd,
  ProjectMaterialEdit,
  ProjectMaterialReport,
} from "../pages/ProjectMaterials";

export const register = (props) => {
  const basePath = "project-materials";

  return (
    <>
      <Route path={basePath} element={<ProjectMaterialList />} exact={true} />
      <Route path={`${basePath}/add`} element={<ProjectMaterialAdd />} />
      <Route path={`${basePath}/edit/:id`} element={<ProjectMaterialEdit />} />
      <Route path={`${basePath}-report`} element={<ProjectMaterialReport />} />
    </>
  );
};
