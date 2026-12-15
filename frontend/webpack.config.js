const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const webpack = require("webpack");

// For PWA
const CopyWebpackPlugin = require("copy-webpack-plugin");

module.exports = (env, argv) => {
  const isProduction = argv.mode === "production";

  return {
    entry: "./src/main.jsx",

    output: {
      path: path.resolve(__dirname, "dist"),
      filename: "assets/[name].[contenthash].js",
      publicPath: "/",
      clean: true,
    },

    resolve: {
      extensions: [".js", ".jsx"],
    },

    module: {
      rules: [
        {
          test: /\.jsx?$/,
          exclude: /node_modules/,
          use: {
            loader: "babel-loader",
          },
        },
        {
          test: /\.css$/,
          use: [
            isProduction ? MiniCssExtractPlugin.loader : "style-loader",
            "css-loader",
          ],
        },
        {
          test: /\.(png|jpe?g|gif|svg|webp)$/i,
          type: "asset/resource",
        },
      ],
    },

    // plugins: [
    //   new HtmlWebpackPlugin({
    //     template: "./public/index.html",
    //   }),

    //   new webpack.DefinePlugin({
    //     "process.env.API_BASE_URL": JSON.stringify(
    //       process.env.API_BASE_URL || "/api",
    //     ),
    //   }),

    //   ...(isProduction
    //     ? [
    //         new MiniCssExtractPlugin({
    //           filename: "assets/[name].[contenthash].css",
    //         }),
    //       ]
    //     : []),
    // ],

    plugins: [
      new HtmlWebpackPlugin({
        template: "./public/index.html",
      }),

      new CopyWebpackPlugin({
        patterns: [
          {
            from: path.resolve(__dirname, "public"),
            to: path.resolve(__dirname, "dist"),
            globOptions: {
              ignore: ["**/index.html"],
            },
          },
        ],
      }),

      new webpack.DefinePlugin({
        "process.env.API_BASE_URL": JSON.stringify(
          process.env.API_BASE_URL || "/api",
        ),
      }),

      ...(isProduction
        ? [
            new MiniCssExtractPlugin({
              filename: "assets/[name].[contenthash].css",
            }),
          ]
        : []),
    ],

    devServer: {
      port: 3000,
      historyApiFallback: true,
      hot: true,
      proxy: [
        {
          context: ["/api"],
          target: "http://localhost:4000",
          changeOrigin: true,
        },
      ],
    },

    optimization: {
      runtimeChunk: "single",
      splitChunks: {
        chunks: "all",
      },
    },
  };
};
