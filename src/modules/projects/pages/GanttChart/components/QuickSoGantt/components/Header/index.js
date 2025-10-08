import React from "react";
import styles from "./styles.module.css";

const Header = (props) => {
  return (
    <div className={styles.header}>
      <div className={styles.headerLeft}>
        <h1 className={styles.headerTitle}>React Gantt Chart</h1>
      </div>

      <div className={styles.headerRight}>
        <button className={styles.headerButton}>Add New</button>
        <button className={styles.headerButton}>Filter</button>
      </div>
    </div>
  );
};

export default Header;
