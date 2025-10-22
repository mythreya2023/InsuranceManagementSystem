import React from 'react';
import { GoCheck } from "react-icons/go";
import { useNavigate } from 'react-router-dom';
import img from "../assets/logo-img.png";
import familyImg from "../assets/imgs/family.png";
import fam2 from "../assets/imgs/fam2.png";

import ic3 from "../assets/imgs/ic3.jpg";


// Placeholder for family photo

function LandingPagePart(){
      const navigate = useNavigate();
      return(
        <div className='WholeLandingPage'>
          <Header/>
      <section className='mainpart' id="home" style={{background: `url(${familyImg}) no-repeat center/cover #f0f0f0`}}>
        {/* <img src={familyImg} alt="family" style={} /> */}
        <div style={{textShadow: "0 0 40px #000000"}}>
        <h1>Jahan bharosa ho, <br/> PoliZen ho.</h1>
        <p>Your family, your home, your future-- secure it all with <br/>insurance you can trust.Simple, flexible and built around your needs.</p>
        </div>
        <div>
          <button className="Login" onClick={() => navigate('/login')}>Login</button>
          <button className="ExplorePlans" onClick={() => navigate('/signup')}>Sign Up</button>
        </div> 
      </section>
      <LandingPagePart1/>
      <InsuranceList className="insurance-app"/>
      <LandpageCards/>
      <LandingPageFooter/>
      </div>
      );
    }
    export  default LandingPagePart;


    function Header(){
  const navigate = useNavigate();
  return(
<>
<div className="header">

  <h2>
    <div className="nav-logo" style={{color:"white"}}>
      <img src={img} alt="logo" style={{width:"30px",height:"30px"}}/> PoliZen
    </div>
  </h2>
   <nav style={{padding:"28px 300px", display:"flex", gap:"20px"}}>
        <a href="#home" style={{textDecoration:"none"}}>Home</a>
        <a href="#categories" style={{textDecoration:"none"}}>Categories</a>
        <a href="#popular-plans" style={{textDecoration:"none"}}>InsurancePlans</a>
        <a href="#contact" style={{textDecoration:"none"}}>Contact</a> 
    </nav>
        <button className="Login" onClick={() => navigate('/login')}>Login</button>
</div>
</>
  );
}
export {Header};

function LandingPagePart1(){
    const tick=<GoCheck className="check"/>;
    return(
      <>
  
      <div className='part2'>
      <h2>We're Here to Secure What Matters Most to You</h2>
      <p className='Part2description'>With personalized advice and caring support, PoliZen helps you make confident decisions for your family's future -- every step of the way. Clear,simple,and always in your best interest.</p>
      
      <article className='sideCard'>
        <h2>Establishment & Features</h2>
        <div className='sideCard-para'>Since 2005,PoliZen has been helping Indian families and professionals protect their dreams -- offering reliable coverage,fast claims,and trusted support.</div>
        <div className='sideCard-list'>
         <div>{tick}Protect and grow your savings</div>
         <div>{tick}Get quotes from top insurers instantly</div>
         <div>{tick}Save more with flexible plans</div>
         <div>{tick}Full control over your policy anytime</div>
         <div>{tick}Easy digital access to all your plans</div>
         <div>{tick}Guaranteed support & timely claim assistance</div>
         </div>
      </article>
      <div className="photo photo-placeholder" style={{background: `url(${fam2}) no-repeat center/cover #f0f0f0`}}>
        <div className="photo-content" style={{background: "#00000017", textShadow: "0 0 40px #000000"}}>
         <h3>Family Protection</h3>
          <p>Secure your family's future with comprehensive insurance coverage</p>
        </div>
      </div>
      </div> 
      </>); 
    
    } 
    export  {LandingPagePart1};


  function InsuranceCard({ title, description, image }) {
  return (
    <div className="insurance-card">
      {image ? (
        <img src={image} alt={title} className="card-image" />
      ) : (
        <div className="card-image-placeholder">
          <div className="placeholder-icon">🛡️</div>
        </div>
      )}
      <div className="card-overlay" style={{textShadow: "0 0 40px black"}}>
        <h2>{title}</h2>
        <p>{description}</p>
        <span className="card-arrow">➔</span>
      </div>
    </div>
  );
}
export  {InsuranceCard};

const data1 = [
  {
    title: "Individual Insurance",
    description: "Coverage for individuals who want protection for personal risks.",
    image: "https://www.shutterstock.com/image-photo/happy-young-latin-business-man-260nw-2389861767.jpg"
  },
  {
    title: "General Insurance",
    description: "Non-life coverage including vehicle, property, travel and more.",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQg9fwzdFSqyd2CsrR52SCv-Em-ISRJ0o20Mw&s"
  },
  {
    title: "Health Insurance",
    description: "Medical coverage to protect you during illness or hospitalization.",
    image: ic3
  },
  {
    title: "Family Insurance",
    description: "Comprehensive protection for your entire family under a single policy.",
    image: "https://www.andretorophotography.com/hubfs/Joshua-Tree-family-vertical-Monica.jpg"
  }
];
   
function InsuranceList() {
  return (
    <div className="insurance-container" id="categories">
      <h1 className="insuranceList-heading">Explore Our Insurance Categories</h1>
      <p className="insuranceList-subheading">From health to home to personal protection — PoliZen offers a wide range of insurance products designed to safeguard every part of your life.</p>
    
      {
        data1.map((item, index) => (
          <InsuranceCard
            key={index}
            title={item.title}
            description={item.description}
            image={item.image}
          />
        ))
      }
    </div>
  );
}
export { InsuranceList};


    function BuiltOnTrust(props){
  return(
    <div>
     
    <div className="content1" >{props.content1}</div>
    <div className="content2">{props.content2}</div>
    <div className="content3">{props.content3}  </div>
    </div>
    
  );

} export {BuiltOnTrust};

 function Cards(props){
  return(
<div className='card'>
<div className="heading">{props.heading}</div>
<div className="cost">{props.cost}</div>
<div className="features">{props.features.map((f1,index)=>(
  <li key={index}>< GoCheck className="check"/>{f1}</li>))}
  </div>
 {/* <button className="BuyNow">Buy Now</button> */}
</div>
    );
}
export {Cards} ;

function LandpageCards() {
const BuiltOnTrustData=[
  {content1:"25+",content2:"years of trust",content3:"serving Indian families since 1998"},
    {content1:"5000+",content2:"Branches Across India",content3:"Nationalwide presence"},
    {content1:"98%",content2:"Claims Settlement Ratio",content3:"Quick and hassle-free claims"}
]
  const popularPlansData=[
    {heading:"Family Health Plan",cost:"Starting at ₹1,999",features:["Coverage upto 5 lakhs", "No waiting period", "Cashless treatement across top hospitals"]},
{heading:"Term Life Insurance",cost:"Starting at ₹999",features:["Coverage upto to 1 crore", "Tax benefits under 80c", "Flexible payment options"]},
{heading:"Car Insurance",cost:"Starting at ₹2,499",features:["Compehensive coverage", "Zero depreciation add-on", "24/7 roadside assitance"]}

]
  return (
    <>
    
      <div className="build-on-trust">
        <h3>Built on Trust</h3>
        {BuiltOnTrustData.map((data,index)=>(
          <BuiltOnTrust  key={index}{...data} />
        ))}
      </div>
      <section className="popular-plans" id="popular-plans">
      <div className='mainHeading'>Popular Insurance Plans</div>
      <div id="intro">
        <div className='description' style={{margin:"auto"}}>Choose from our most trusted insurance plans --crafted to meet
          the unique needs of Indian families, professionals, and vehicle owners.</div>
      </div>
      <div id="cards">
        {popularPlansData.map((plan,index)=> (
            <Cards className="card" key={index}{...plan}/>
  ))}
     </div>
     </section>
     <section className="contact-us" id="contact">
      <div>
        <h2>Contact</h2>
        <p>Give a call to us: +91 8123212139</p>
      </div>
     </section>
   </>
  )
}
export {LandpageCards};

function LandingPageFooter(){
  return(
    <div className='footer'>
      <p>PoliZen</p>
        <nav>
        <a href="#">Home</a>|
        <a href="#categories">Categories</a>|
        <a href="#popular-plans">Insurance Plans</a>|
        <a href="#contact">Contact</a> 
        </nav>
   <p className='footerp'>PoliZen has been helping Indian families stay financially secure for years. We're here to<br/>
   protect what matters most-- your people, your plans, your peace.</p>
<div>&copy;2025 PoliZen | Powered by Cognizant</div>

    </div>
  )
}
export {LandingPageFooter};



