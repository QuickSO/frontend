import React from "react";
import { Route } from "react-router-dom";
import AllUploadsPage from "../pages/OrganizedUploads";

export const register = () => {
  const basePath = "organized-uploads";

  return <Route path={basePath} element={<AllUploadsPage />} exact={true} />;
};
