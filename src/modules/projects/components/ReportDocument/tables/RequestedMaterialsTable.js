import { Text, View } from "@react-pdf/renderer";
import moment from "moment";
import styles from "./styles";

const Table = ({ data = [] }) => {
  return (
    <View style={styles.table}>
      <View style={styles.tableHeader}>
        <View
          style={{
            ...styles.tableHeaderCell,
            flex: 3,
            borderLeft: 0,
          }}
        >
          <Text>Material Name</Text>
        </View>

        <View
          style={{
            ...styles.tableHeaderCell,
            ...styles.tableHeaderCellCenter,
          }}
        >
          <Text style={{ textAlign: "center" }}>Quantity</Text>
        </View>

        <View
          style={{
            ...styles.tableHeaderCell,
            ...styles.tableHeaderCellCenter,
          }}
        >
          <Text style={{ textAlign: "center" }}>Delivery Date</Text>
        </View>
      </View>

      <View style={styles.tableBody}>
        {data?.map((record, index) => (
          <View
            style={{
              ...styles.tableRow,
              borderBottomWidth: index === data?.length - 1 ? 0 : 1,
            }}
            key={index}
          >
            <View style={{ ...styles.tableRowCell, flex: 3, borderLeft: 0 }}>
              <Text>{record?.material_name}</Text>
            </View>

            <View
              style={{
                ...styles.tableRowCell,
                ...styles.tableRowCellCenter,
              }}
            >
              <Text>{record?.quantity}</Text>
            </View>

            <View
              style={{
                ...styles.tableRowCell,
                ...styles.tableRowCellCenter,
              }}
            >
              <Text>
                {moment(record?.delivery_date).format("DD MMM, YYYY")}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

export default Table;
