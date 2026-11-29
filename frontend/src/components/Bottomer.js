import { useState } from 'react'
import { Link, useLocation,useNavigate } from 'react-router-dom'
import { useContext } from 'react';
import { AppContext } from '../context';
import { FaShoppingCart } from 'react-icons/fa'
import { IoExit } from "react-icons/io5";
import LoadingPlaceholder from './LoadingPlaceholder';
import { IoMdInformationCircleOutline } from "react-icons/io";
import { MdOutlineContactSupport } from "react-icons/md";
import { FaHome } from 'react-icons/fa';
import { IoIosContact } from "react-icons/io";
import Order from './Order';
import ShowFullCart from "./profile/fullcart"


const showOrders=(props)=>{
  let summa=0
  props.orders.forEach(el=> summa+= Number.parseFloat(el.price * el.count ) )
  return (<>
    <div className="shop-cart__items">
      {props.orders.map(el =>(
              <Order   key={el.id} item={el} onDelete={props.onDelete}  onChangeCount={props.onChangeCount}/>
       ))}
    </div>
    <div className="result-block">
      <p className="summa">Сумма: {new Intl.NumberFormat().format(summa)}$</p>
      <button className=' action-button buyButton' onClick={props.createOrder}>Купить</button>
    </div>
  </>)
}

const showNothing=()=>{
  return (<div className='empty'>
    <h2>Товаров нет</h2>  
 </div>)
}
export default function Bottomer({ orders = [], onDelete, onChangeCount,locationArea ,setIsOpenBurger}) {
      const [isFullCartModalOpen, setIsFullCartModalOpen] = useState(false);
    const navigate = useNavigate();
    const{user, logout, cartLoading,cartItems,onDeleteOrder,createOrder}=useContext(AppContext)
      const [cartOpen, setCartOpen] = useState(false);
    const location= useLocation();
     async function handleLogout() {
    await logout();
    navigate('/login');
  }
  return (
    <div className='bottomer'>
      <ul className="nav">
              <li><IoMdInformationCircleOutline /> </li>
              <li><MdOutlineContactSupport /></li>
              <li><FaShoppingCart className={`shop-cart-button ${cartOpen&&'active'}`} onClick={()=>setIsFullCartModalOpen(!isFullCartModalOpen)} /></li>
              
                <li><FaHome className='home-button cabinet-head-button' onClick={() => navigate('/')}/></li>
              <li>{user ?location.pathname.startsWith('/cabinet')?( <span className='exit-button cabinet-head-button' onClick={handleLogout}><IoExit /></span>):(
                <>
                  <Link to='/cabinet/overview' className='log-btn'><IoIosContact /></Link>
                </>
              ) : (
                <Link to="/login" className='log-btn'>Войти в кабинет</Link>
              )}</li>
             </ul>
             {isFullCartModalOpen&&<ShowFullCart orders={cartItems} deleteOrder={onDeleteOrder} changeCount={onChangeCount} createOrder={createOrder} closeFullCart={()=>{setIsFullCartModalOpen(!isFullCartModalOpen);document.body.style.overflow = 'auto';}} ></ShowFullCart>}
    </div>
  )
}
