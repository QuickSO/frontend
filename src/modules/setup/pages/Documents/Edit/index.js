import React, { useEffect, useState } from "react";
import { AddForm } from "../../../components";
import { useNavigate, useParams } from "react-router-dom";
import { makeConfig } from "./config";
import { axios } from "../../../../../App";
import qs from "qs";
import { fetchData } from "../../../../../utils/helpers/data.helper";

const Page = (props) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);
  const config = makeConfig({ navigate });
  const [values, setValues] = useState({
    front: [true, false]?.map((item) => ({
      value: item,
      label: item === true ? "Yes" : "No",
    })),
    back: [true, false]?.map((item) => ({
      value: item,
      label: item === true ? "Yes" : "No",
    })),
  });

  const contentTypes = [
    {
      slug: "documents",
      query: {
        filters: {
          id: {
            $notIn: [id],
          },
        },
      },
      transformer: (item) => ({
        value: item?.id,
        label: item?.name,
      }),
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          parent: data,
        })),
    },
  ];

  useEffect(() => {
    contentTypes?.forEach((contentType) => {
      fetchData(contentType);
    });
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const queryObject = {
          populate: "*",
        };

        const response = await axios.get(
          `/${config?.slugs?.plural}/${id}?${qs.stringify(queryObject)}`
        );

        if (response?.data) {
          setData({
            ...response?.data?.data?.attributes,
            id: response?.data?.data?.id,
            front_image: response?.data?.data?.attributes?.front_image?.data?.id,
            back_image: response?.data?.data?.attributes?.back_image?.data?.id,
            parent: response?.data?.data?.attributes?.parent?.data?.id,
          });
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);


  return (
    <AddForm config={config} data={data} loading={loading} values={values} />
  );
};

export default Page;
