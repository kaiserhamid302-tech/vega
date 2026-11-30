const React = require('react');
const {Text} = require('react-native');

const MaterialCommunityIcons = ({name, ...props}) =>
  React.createElement(Text, props, name || 'icon');

module.exports = MaterialCommunityIcons;
module.exports.default = MaterialCommunityIcons;
