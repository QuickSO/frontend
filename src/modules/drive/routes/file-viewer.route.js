import React from "react";
import { Route } from "react-router-dom";
import FileViewerPage from "../pages/FileViewer";

export const register = () => {
  const basePath = "file/:fileId";

  return <Route path={basePath} element={<FileViewerPage />} exact={true} />;
};