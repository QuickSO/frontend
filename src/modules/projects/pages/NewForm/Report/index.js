import React, { useEffect, useState } from "react";
import { ReportDataTable } from "../../../components";
import { useNavigate } from "react-router-dom";
import config from "./config";
import { axios } from "../../../../../App";
import qs from "qs";

const Page = () => {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const query = { populate: "*" };
      const response = await axios.get(`/new-forms?${qs.stringify(query)}`);

      if (response?.data?.data) {
        setData(
          response.data.data.map((item) => ({
            id: item.id,
            ...item.attributes,
          }))
        );
      }
    } catch (error) {
      console.error("Error fetching report:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <ReportDataTable
      data={data}
      loading={loading}
      config={config}
      actions={{
        onAdd: () => navigate("/quick-projects/new-forms/add"),
        onRefresh: fetchData,
      }}
      onBack={() => navigate("/quick-projects/reports")}
    />
  );
};

export default Page;
