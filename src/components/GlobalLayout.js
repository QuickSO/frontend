// GlobalLayout.js

import React from "react";
import LanguageSelector from "./LanguageSelector";

const GlobalLayout = ({ children }) => {
  return (
    <div>
      <LanguageSelector />
      {children}
    </div>
  );
};

export default GlobalLayout;
