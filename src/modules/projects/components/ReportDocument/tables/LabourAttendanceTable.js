import { Text, View } from "@react-pdf/renderer";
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
          <Text>Manpower Type</Text>
        </View>

        <View
          style={{
            ...styles.tableHeaderCell,
            ...styles.tableHeaderCellCenter,
          }}
        >
          <Text style={{ textAlign: "center" }}>Workers</Text>
        </View>

        <View
          style={{
            ...styles.tableHeaderCell,
            ...styles.tableHeaderCellCenter,
          }}
        >
          <Text style={{ textAlign: "center" }}>Hours</Text>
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
              <Text>{record?.manpower_type}</Text>
            </View>

            <View
              style={{
                ...styles.tableRowCell,
                ...styles.tableRowCellCenter,
              }}
            >
              <Text>{record?.workers}</Text>
            </View>

            <View
              style={{
                ...styles.tableRowCell,
                ...styles.tableRowCellCenter,
              }}
            >
              <Text>{record?.hours}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

export default Table;
