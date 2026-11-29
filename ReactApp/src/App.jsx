function Product(props) {
  return (
    <div>
      <img
        src="https://images.unsplash.com/photo-1756443110105-3badce171bcc?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
        alt={props.name}
      />

      <h1>Name: {props.name}</h1>
      <h1>Description: {props.description}</h1>
    </div>
  );
}

export default Product;