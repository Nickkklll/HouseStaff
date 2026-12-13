import { useState } from 'react'
import { Link, NavLink, useLocation,useNavigate } from 'react-router-dom'
import { useContext } from 'react';
import { AppContext } from '../context';
import { FaShoppingCart } from 'react-icons/fa'
import { IoExit } from "react-icons/io5";

import { IoMdInformationCircleOutline } from "react-icons/io";
import { MdOutlineContactSupport } from "react-icons/md";
import { FaHome } from 'react-icons/fa';
import { IoIosContact } from "react-icons/io";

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
      <li><NavLink to='/aboutUs' aria-label="О нас" className={({isActive})=>isActive?"active":""}><IoMdInformationCircleOutline /></NavLink> </li>
        <li><NavLink to='/contact' aria-label="Контакты" className={({isActive})=>isActive?"active":""}><MdOutlineContactSupport /></NavLink></li>
              
              <li><FaShoppingCart className={`shop-cart-button`} onClick={()=>setIsFullCartModalOpen(!isFullCartModalOpen)} /></li>
            
               
              {locationArea !== 'cabinet' ? (
                <li>{user ?location.pathname.startsWith('/cabinet')?( <span className='exit-button cabinet-head-button' onClick={handleLogout}><IoExit /></span>):(
                  <>
                    <Link to='/cabinet/overview' className='log-btn'><IoIosContact /></Link>
                  </>
                ) : (
                  <Link to="/login" className='log-btn'>Войти в кабинет</Link>
                )}</li>
              ):(<>
                 <li><FaHome className={`home-button cabinet-head-button  `} onClick={() => navigate('/')}/></li>
              </>)}
             </ul>
             {isFullCartModalOpen&&<ShowFullCart orders={cartItems} deleteOrder={onDeleteOrder} changeCount={onChangeCount} createOrder={createOrder} closeFullCart={()=>{setIsFullCartModalOpen(!isFullCartModalOpen);document.body.style.overflow = 'auto';}} ></ShowFullCart>}
    </div>
  )
}
