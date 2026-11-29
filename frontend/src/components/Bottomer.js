import { useState } from 'react'
import { Link, useLocation,useNavigate } from 'react-router-dom'
import { useContext } from 'react';
import { AppContext } from '../context';
import { FaShoppingCart } from 'react-icons/fa'
import { IoExit } from "react-icons/io5";

import { IoMdInformationCircleOutline } from "react-icons/io";
import { MdOutlineContactSupport } from "react-icons/md";
import { FaHome } from 'react-icons/fa';
import { IoIosContact } from "react-icons/io";
import Order from './Order';
import ShowFullCart from "./profile/fullcart"





export default function Bottomer({ orders = [], onDelete, onChangeCount,locationArea ,setIsOpenBurger}) {
      const [isFullCartModalOpen, setIsFullCartModalOpen] = useState(false);
    const navigate = useNavigate();
    const{user, logout,cartItems,onDeleteOrder,createOrder}=useContext(AppContext)
      const [cartOpen, ] = useState(false);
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
