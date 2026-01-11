"use strict";

const webpack = require("webpack"); // 1. Add this line
const { merge } = require("webpack-merge");
const common = require("./webpack.common.js");
const PATHS = require("./paths");
const NodePolyfillPlugin = require("node-polyfill-webpack-plugin");

const config = merge(common, {
  plugins: [
    new NodePolyfillPlugin(),
    // 2. Add the ProvidePlugin to define 'process'
    new webpack.ProvidePlugin({
      process: "process/browser",
    }),
  ],
  entry: {
    popup: PATHS.src + "/popup.js",
    contentScript: PATHS.src + "/contentScript.js",
    background: PATHS.src + "/background.js",
  },
  resolve: {
    fallback: {
      child_process: false,
      worker_threads: false,
      module: false,
      fs: false,
    },
  },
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
});

module.exports = config;
