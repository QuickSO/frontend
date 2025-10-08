import React, { useEffect, useState } from "react";
import { AddForm } from "../../../components";
import { useNavigate, useParams } from "react-router-dom";
import { makeConfig } from "./config";
import { axios } from "../../../../../App";
import { fetchData } from "../../../../../utils/helpers/data.helper";
import qs from "qs";

const Page = (props) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);
  const [values, setValues] = useState({
    status: ["Pending", "Approved"]?.map((item) => ({
      value: item,
      label: item,
    })),
    material_item: [],
    all_material_item: [],
    approved_by: [],
  });
  const config = makeConfig({ navigate });
  const contentTypes = [
    {
      slug: "employees",
      query: {
        filters: {
          is_deleted: false,
        },
      },
      transformer: (item) => ({
        value: item?.id,
        label: `${item?.first_name} ${item?.last_name}`,
        uid: item?.uid,
      }),
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          employee: data,
          // approved_by: data,
        })),
    },
    {
      slug: "material-groups",
      transformer: (item) => ({
        value: item?.id,
        label: item?.name,
      }),
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          material_group: data,
        })),
    },
    {
      slug: "material-items",
      query: {
        populate: "*",
        pagination: {
          limit: 999,
        },
      },
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          all_material_item: data,
        })),
    },
    {
      slug: "material-units",
      transformer: (item) => ({
        value: item?.id,
        label: item?.name,
      }),
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          material_unit: data,
        })),
    },
    {
      slug: "tasks",
      transformer: (item) => ({
        value: item?.id,
        label: item?.name,
      }),
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          task: data,
        })),
    },
    {
      slug: "employees/approvers",
      transformer: (item) => ({
        value: item?.id,
        label: `${item?.first_name} ${item?.last_name}`,
      }),
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          approved_by: data,
        })),
    },
  ];

  useEffect(() => {
    contentTypes?.forEach((contentType) => {
      fetchData(contentType);
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const queryObject = {
          populate: "*",
        };

        const finalId = props?.mode === "embed" ? props?.query?.entryId : id;

        const response = await axios.get(
          `/${config?.slugs?.plural}/${finalId}?${qs.stringify(queryObject)}`
        );

        if (response?.data) {
          const materialGroupId =
            response?.data?.data?.attributes?.material_group?.data?.id;

          if (!materialGroupId) {
            setValues((prev) => ({
              ...prev,
              material_item: [],
            }));
          } else {
            setValues((prev) => ({
              ...prev,
              material_item: values?.all_material_item
                ?.filter(
                  (item) => item?.material_group?.data?.id === materialGroupId
                )
                ?.map((item) => ({
                  value: item?.id,
                  label: item?.name,
                })),
            }));
          }

          setData({
            ...response?.data?.data?.attributes,
            id: response?.data?.data?.id,
            material_group:
              response?.data?.data?.attributes?.material_group?.data?.id,
            material_item:
              response?.data?.data?.attributes?.material_item?.data?.id,
            material_unit:
              response?.data?.data?.attributes?.material_unit?.data?.id,
            employee: response?.data?.data?.attributes?.employee?.data?.id,
            approved_by:
              response?.data?.data?.attributes?.approved_by?.data?.id,
            task: response?.data?.data?.attributes?.task?.data?.id,
          });
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, values?.all_material_item, props?.query?.entryId]);

  return (
    <AddForm
      config={config}
      data={data}
      loading={loading}
      values={values}
      mode={props?.mode}
      actions={props?.actions}
      disabledItems={props?.disabledItems}
      onFieldChange={{
        material_group: (antForm) => {
          const materialGroupId = antForm.getFieldValue("material_group");

          antForm.setFieldValue("material_item", undefined);

          if (!materialGroupId) {
            setValues((prev) => ({
              ...prev,
              material_item: [],
            }));
          } else {
            setValues((prev) => ({
              ...prev,
              material_item: values?.all_material_item
                ?.filter(
                  (item) => item?.material_group?.data?.id === materialGroupId
                )
                ?.map((item) => ({
                  value: item?.id,
                  label: item?.name,
                })),
            }));
          }
        },
      }}
    />
  );
};

export default Page;
