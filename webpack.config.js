import path from "path";
import HtmlWebpackPlugin from "html-webpack-plugin";

export default {
	mode: "development",
	entry: "./src/index.js",
	output: {
		filename: "[name].[contenthash].js",
		path: path.resolve(import.meta.dirname, "dist"),
		clean: true,
	},
	devtool: "eval-source-map",
	devServer: {
		static: "./dist",
		open: true,
		hot: true,
		port: 8080,
	},
	plugins: [
		new HtmlWebpackPlugin({
			template: "./src/template.html",
			title: "Full Webpack App",
		}),
	],
	module: {
		rules: [
			{
				test: /\.js$/i,
				exclude: /node_modules/,
				use: "babel-loader",
			},
			{
				test: /\.css$/i,
				use: ["style-loader", "css-loader"],
			},
			{
				test: /\.(png|svg|jpg|jpeg|gif)$/i,
				type: "asset/resource",
			},
		],
	},
};
