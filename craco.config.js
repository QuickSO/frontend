const webpack = require("webpack");

module.exports = {
  webpack: {
    configure: {
      resolve: {
        fallback: {
          process: require.resolve("process/browser"),
          zlib: require.resolve("browserify-zlib"),
          stream: require.resolve("stream-browserify"),
          util: require.resolve("util"),
          buffer: require.resolve("buffer"),
          asset: require.resolve("assert"),
        },
        extensions: [".mjs"],
      },
      plugins: [
        new webpack.ProvidePlugin({
          Buffer: ["buffer", "Buffer"],
          process: "process/browser",
        }),
      ],
      module: {
        rules: [
          {
            test: /\.m?js/,
            resolve: {
              fullySpecified: false,
            },
          },
        ],
      },
    },
  },
};


// const webpack = require("webpack");

// module.exports = {
//   webpack: {
//     configure: (webpackConfig) => {
//       // Existing resolve and plugin configurations
//       webpackConfig.resolve.fallback = {
//         process: require.resolve("process/browser"),
//         zlib: require.resolve("browserify-zlib"),
//         stream: require.resolve("stream-browserify"),
//         util: require.resolve("util"),
//         buffer: require.resolve("buffer"),
//         asset: require.resolve("assert"),
//       };
//       webpackConfig.resolve.extensions.push(".mjs");

//       webpackConfig.plugins.push(
//         new webpack.ProvidePlugin({
//           Buffer: ["buffer", "Buffer"],
//           process: "process/browser",
//         })
//       );

//       webpackConfig.module.rules.push({
//         test: /\.m?js/,
//         resolve: {
//           fullySpecified: false,
//         },
//       });

//       // Optimization for splitting chunks
//       webpackConfig.optimization = {
//         splitChunks: {
//           chunks: 'all',
//           maxInitialRequests: Infinity,
//           minSize: 0,
//           cacheGroups: {
//             vendor: {
//               test: /[\\/]node_modules[\\/]/,
//               name(module) {
//                 if (module.context && module.context.match(/[\\/]node_modules[\\/](.*?)([\\/]|$)/)) {
//                   const packageName = module.context.match(/[\\/]node_modules[\\/](.*?)([\\/]|$)/)[1];
//                   return `npm.${packageName.replace('@', '')}`;
//                 }
//                 return null;
//               },
//             },
//           },
//         },
//       };

//       return webpackConfig;
//     },
//   },
// };