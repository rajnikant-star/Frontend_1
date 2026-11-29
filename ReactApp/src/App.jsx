function Product(props) {
  return (
    <div>
      <img
        src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSBDtIKjKLaNxq0UQ7jbTA1Friqh0pYcmEnoK73krelCg&s=10"
        alt={props.name}
      />

      <h1>Name: {props.name}</h1>
      <h1>Description: {props.description}</h1>
    </div>
  );
}

export default Product;