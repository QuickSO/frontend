import { axios } from "../../../../../App";
import config from "../config";
import { notification } from "antd";

export const makeConfig = ({ navigate }) => ({
  id: `${config?.plural}-edit`,
  title: `Edit ${config?.entityNames?.singular}`,
  pageTitle: `Edit ${config?.entityNames?.singular}`,
  breadcrumbs: [
    {
      path: "/quick-projects/dashboard",
      title: "Home",
    },
    {
      path: `/quick-projects/${config?.slugs?.plural}`,
      title: config?.entityNames?.plural,
    },
    {
      path: "",
      title: `Edit ${config?.entityNames?.singular}`,
    },
  ],
  components: [
    {
      span: 24,
      component: "select",
      label: "Task",
      name: "task",
      placeholder: "Select task",
      required: true,
      rules: [
        {
          required: true,
          message: "Task is required!",
        },
      ],
      disabled: true,
    },
    {
      span: 12,
      component: "select",
      label: "Work Group",
      name: "work_group",
      placeholder: "Select work group",
      required: true,
      rules: [
        {
          required: true,
          message: "Work group is required!",
        },
      ],
      disabled: true,
    },
    {
      span: 12,
      component: "select",
      label: "Work Item",
      name: "work_item",
      placeholder: "Select work item",
      required: true,
      rules: [
        {
          required: true,
          message: "Work item is required!",
        },
      ],
      disabled: true,
    },
    // {
    //   span: 12,
    //   component: "select",
    //   label: "Work Unit",
    //   name: "work_unit",
    //   placeholder: "Select work unit",
    //   required: true,
    //   rules: [
    //     {
    //       required: true,
    //       message: "Work unit is required!",
    //     },
    //   ],
    //   disabled: true,
    // },
    {
      span: 12,
      component: "number",
      label: "Quantity",
      name: "quantity",
      required: true,
      placeholder: "Enter quantity",
      rules: [
        {
          required: true,
          message: "Quantity is required!",
        },
      ],
      min: 0,
      disabled: true,
    },
    {
      span: 12,
      component: "number",
      label: "Amount",
      name: "amount",
      required: true,
      placeholder: "Enter amount",
      rules: [
        {
          required: true,
          message: "Amount is required!",
        },
      ],
      min: 0,
      disabled: true,
    },
    {
      span: 12,
      component: "select",
      label: "Status",
      name: "status",
      placeholder: "Select status",
      required: true,
      rules: [
        {
          required: true,
          message: "Status is required!",
        },
      ],
    },
    {
      span: 24,
      component: "editor",
      label: "Description",
      name: "description",
      placeholder: "Enter description",
      rows: 5,
      disabled: true,
    },
  ],
  actions: {
    onBack: () => navigate(`/quick-projects/${config?.slugs?.plural}`),
    onFinish: async (values, data) => {
      try {
        const response = await axios.put(
          `/${config?.slugs?.plural}/${data?.id}`,
          {
            data: values,
          }
        );

        if (response?.data) {
          return {
            success: true,
            message: `Edit ${config?.entityNames?.singular?.toLowerCase()} successfully!`,
          };
        }

        throw new Error();
      } catch (error) {
        return {
          success: false,
          message: error?.response?.data?.error?.message,
        };
      }
    },
    // onFinish: async (values, data) => {
    //   try {
    //     const response = await axios.put(
    //       `/${config?.slugs?.plural}/${data?.id}`,
    //       {
    //         data: values,
    //       }
    //     );

    //     if (response?.data) {
    //       if (values?.status === "Rejected") {
    //         const checkResponse = await axios.get(
    //           `/stock-ledgers/${values?.work_item}`
    //         );

    //         if (checkResponse?.data) {
    //           const stockAmount =
    //             checkResponse?.data?.data?.attributes?.quantity;

    //           const returnResponse = await axios.put(
    //             `/stock-ledgers/${values?.work_item}`,
    //             {
    //               data: {
    //                 quantity: stockAmount + values?.amount,
    //               },
    //             }
    //           );

    //           if (returnResponse?.data) {
    //             notification["success"]({
    //               message: `Edit ${config?.entityNames?.singular}`,
    //               description: `Return items to stock successfully!`,
    //             });
    //           }
    //         }
    //       }

    //       return {
    //         success: true,
    //         message: `Edit ${config?.entityNames?.singular?.toLowerCase()} successfully!`,
    //       };
    //     }
    //   } catch (error) {
    //     return {
    //       success: false,
    //       message: error?.response?.data?.error?.message,
    //     };
    //   }
    // },
  },
  ...config,
});
