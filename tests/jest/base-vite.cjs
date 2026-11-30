module.exports = ({ types }) => ({
  visitor: {
    MemberExpression(ruta) {
      const { node } = ruta
      if (
        node.computed ||
        !types.isIdentifier(node.property, { name: 'BASE_URL' }) ||
        !types.isMemberExpression(node.object) ||
        node.object.computed ||
        !types.isIdentifier(node.object.property, { name: 'env' }) ||
        !types.isMetaProperty(node.object.object) ||
        node.object.object.meta.name !== 'import' ||
        node.object.object.property.name !== 'meta'
      ) {
        return
      }
      ruta.replaceWith(types.stringLiteral('/'))
    },
  },
})
