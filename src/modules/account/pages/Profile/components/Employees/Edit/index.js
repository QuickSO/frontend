import React, { useEffect, useState } from "react";
import { AddForm } from "../../../../../components";
import { useNavigate } from "react-router-dom";
import { makeConfig } from "../../../../../../setup/pages/Employees/Edit/config";
import { axios } from "../../../../../../../App";
import { fetchData } from "../../../../../../../utils/helpers/data.helper";
import qs from "qs";
import moment from "moment";
import { useSelector } from "react-redux";
import Pluralize from "pluralize";

const Page = (props) => {
  const navigate = useNavigate();
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);
  const [values, setValues] = useState({
    gender: ["Male", "Female"]?.map((item) => ({
      value: item,
      label: item,
    })),
  });
  const config = makeConfig({ navigate });
  const { user } = useSelector((state) => state?.auth);
  const contentTypes = [
    {
      slug: "initials",
      transformer: (item) => ({
        value: item?.id,
        label: item?.name,
      }),
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          initial: data,
        })),
    },
    {
      slug: "states",
      transformer: (item) => ({
        value: item?.id,
        label: item?.name,
      }),
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          state: data,
        })),
    },
    {
      slug: "cities",
      transformer: (item) => ({
        value: item?.id,
        label: item?.name,
      }),
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          city: data,
        })),
    },
    {
      slug: "departments",
      transformer: (item) => ({
        value: item?.id,
        label: item?.name,
      }),
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          department: data,
        })),
    },
    {
      slug: "job-titles",
      transformer: (item) => ({
        value: item?.id,
        label: item?.name,
      }),
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          job_title: data,
        })),
    },
    {
      slug: "designations",
      transformer: (item) => ({
        value: item?.id,
        label: item?.name,
      }),
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          designation: data,
        })),
    },
    {
      slug: "attendance-modes",
      transformer: (item) => ({
        value: item?.id,
        label: item?.name,
      }),
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          attendance_mode: data,
        })),
    },
    {
      slug: "working-days",
      transformer: (item) => ({
        value: item?.id,
        label: item?.name,
      }),
      onSuccess: (data) =>
        setValues((prev) => ({
          ...prev,
          working_days: data,
        })),
    },
  ];

  const getProfileId = async () => {
    const userType = user?.user_type?.toLowerCase()?.replace(/\s/i, "-");
    const queryObject = {
      filters: {
        uid: user?.uid,
      },
    };


    const response = await axios.get(
      `/${Pluralize(userType)}?${qs.stringify(queryObject)}`
    );


    if (response?.data?.data?.length > 0) {
      return response?.data?.data?.[0]?.id;
    }

    return "";
  };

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

        const profileId = await getProfileId();

        console.log('getProfileId', profileId)


        if (profileId === "") {
          throw new Error("");
        }

        const response = await axios.get(
          `/${config?.slugs?.plural}/${profileId}?${qs.stringify(queryObject)}`
        );

        if (response?.data) {
          setData({
            ...response?.data?.data?.attributes,
            id: response?.data?.data?.id,
            city: response?.data?.data?.attributes?.city?.data?.id,
            state: response?.data?.data?.attributes?.state?.data?.id,
            photo: null,
            initial: response?.data?.data?.attributes?.initial?.data?.id,
            job_title: response?.data?.data?.attributes?.job_title?.data?.id,
            designation:
              response?.data?.data?.attributes?.designation?.data?.id,
            department: response?.data?.data?.attributes?.department?.data?.id,
            birthdate: response?.data?.data?.attributes?.joining_date
              ? moment(response?.data?.data?.attributes?.birthdate)
              : null,
            joining_date: response?.data?.data?.attributes?.joining_date
              ? moment(response?.data?.data?.attributes?.joining_date)
              : null,
            anniversary_date: response?.data?.data?.attributes?.anniversary_date
              ? moment(response?.data?.data?.attributes?.anniversary_date)
              : null,
            resignation_date: response?.data?.data?.attributes?.resignation_date
              ? moment(response?.data?.data?.attributes?.resignation_date)
              : null,
            attendance_mode:
              response?.data?.data?.attributes?.attendance_mode?.data?.id,
            working_days:
              response?.data?.data?.attributes?.working_days?.data?.map(
                (item) => item?.id
              ),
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
  }, [user?.uid]);


  return (
    <AddForm
      config={config}
      data={data}
      loading={loading}
      values={values}
      showsHeader={false}
      showsCancel={false}
    />
  );
};

export default Page;
