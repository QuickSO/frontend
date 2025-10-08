import React, { useEffect, useMemo, useState } from "react";
import { AddForm } from "../../../components";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { makeConfig } from "./config";
import { axios } from "../../../../../App";

const unitOptions = ["CUM", "SQM", "NOS"].map((u) => ({ label: u, value: u }));

const Page = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const auth = useSelector((state) => state?.auth);

  // options (for selects etc.)
  const [optionLists] = useState({ unit: unitOptions });

  // record values
  const [initialValues, setInitialValues] = useState(null); // null until loaded
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecord = async () => {
      try {
        const res = await axios.get(`/new-forms/${id}?populate=*`);
        const record = res?.data?.data;
        const a = record?.attributes || {};

        setInitialValues({
          task_code: a.task_code ?? "",
          contract_short_name: a.contract_short_name ?? "",
          structure_type_fk: a.structure_type_fk ?? "",
          structure: a.structure ?? "",
          component: a.component ?? "",
          component_id: a.component_id ?? "",
          activity_name: a.activity_name ?? "",
          weightages: a.weightages ?? null,
          unit: a.unit ?? null,
          scope: a.scope ?? null,
          completed: a.completed ?? null,
          bl_project_start: a.bl_project_start ?? null,
          bl_project_finish: a.bl_project_finish ?? null,
        });
      } catch (err) {
        console.error("Error fetching record:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecord();
  }, [id]);

  // build config with defaults from the loaded record
  const cfg = useMemo(() => {
    return makeConfig({
      navigate,
      auth,
      defaults: initialValues || {},
      recordId: id,
    });
  }, [navigate, auth, initialValues, id]);

  // Render only when loaded so initial/default values are applied on mount
  if (loading) return null;

  // `key` forces remount when initialValues are set, ensuring defaults show up
  return <AddForm key={id} config={cfg} values={optionLists} />;
};

export default Page;
