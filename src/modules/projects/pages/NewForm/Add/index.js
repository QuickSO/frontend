import React, { useState, useEffect } from "react";
import { AddForm } from "../../../components";
import { useNavigate } from "react-router-dom";
import { makeConfig } from "./config";
import { useSelector } from "react-redux";
// import { fetchData } from "../../../../../utils/helpers/data.helper"; // keep if you add dynamic selects later

const Page = () => {
  const navigate = useNavigate();
  const auth = useSelector((state) => state?.auth);
  const config = makeConfig({ navigate, auth });

  // Pre-seed select options for "unit"
  const [values, setValues] = useState({
    unit: [
      { value: "CUM", label: "Cubic Meter (CUM)" },
      { value: "SQM", label: "Square Meter (SQM)" },
      { value: "NOS", label: "Number (NOS)" },
    ],
  });

  // If you later need to preload more dropdowns, do it here
  useEffect(() => {
    // contentTypes.forEach(fetchData);
  }, []);

  return <AddForm config={config} values={values} />;
};

export default Page;
