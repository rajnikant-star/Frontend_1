import './App.css'

function Header() {
  return (
    <div>
      <h1>My React Page</h1>
    </div>
  )
}

function PersonDetails() {
  let name = "Rajnikant"
  let age = 19
  let uni = "GLA University"
  let address = "Mathura, Uttarpradesh"

  return (
    <>
      <h2>Personal Details</h2>
      <p>Name: {name}</p>
      <p>Age: {age}</p>
      <p>Address: {address}</p>
      <p>Uni: {uni}</p>
    </>
  )
}

function HelloWorld() {
  return (
    <h2>Hello World!</h2>
  )
}

function Footer() {
  return (
    <h3>Created by Rajnikant</h3>
  )
}

function App() {
  return (
    <div className="container">
      <Header />
      <hr />
      <PersonDetails />
      <hr />
      <HelloWorld />
      <hr />
      <Footer />
    </div>
  )
}

export default App