import React from 'react'
import { useContext,useState} from 'react';
import { AppContext } from '../context';
import {Outlet,NavLink,useNavigate} from 'react-router-dom';
import { Link } from 'react-router-dom'


import { IoHomeOutline,IoLocationOutline,  IoSettingsOutline} from "react-icons/io5";
import { IoExit } from "react-icons/io5";
import { AiOutlineProduct } from "react-icons/ai";
import { LuClipboardList,LuChartColumnBig  } from "react-icons/lu";
import { CiHeart } from "react-icons/ci";
import { MdOutlineRateReview } from "react-icons/md";
import '../Style/profile/cabinet.scss'


import Header from '../components/Header';
import LoadingPlaceholder from '../components/LoadingPlaceholder';
import Bottomer from '../components/Bottomer';

export default function Cabinet(props) {
 const  [isOpenBurger,setIsOpenBurger]=useState(false)

  const navigate = useNavigate();
  const {user,loading,ordersData,logout }= useContext(AppContext);

  async function handleLogout() {
    await logout();
    setIsOpenBurger(false);
    navigate('/login');
  }
 

  if(loading){
    return (
      <LoadingPlaceholder variant="panels" count={1} />
    )
  }

  if(!user){
    return <p>Пользователь не авторизован</p>;
  }

  let roleMenu;
  if(user.role === 'seller'){
    roleMenu = (
      <>
        <NavLink to='sellerOverview' className={({isActive})=>isActive?"active":" "}><li><LuChartColumnBig />Обзор</li></NavLink>
        <NavLink to='myProduct' className={({isActive})=>isActive?"active":" "}><li><AiOutlineProduct />Мои товары</li></NavLink>
        <NavLink to='review' className={({isActive})=>isActive?"active":" "}><li><MdOutlineRateReview />Отзывы</li></NavLink>
        <NavLink to='sellerOrders' className={({isActive})=>isActive?"active":""}><li><LuClipboardList />Заказы</li></NavLink>
      </>
    );
  } else if (user.role === 'user' ) {
    roleMenu = (
      <>
        <NavLink to='overview' className={({isActive})=>isActive?"active":" "}><li><IoHomeOutline />Обзор</li></NavLink>
        <NavLink to='orders' className={({isActive})=>isActive?"active":" "}><li><LuClipboardList />Мои заказы</li></NavLink>
        <NavLink to='location' className={({isActive})=>isActive?"active":" "}><li><IoLocationOutline />Адреса</li></NavLink>
        <NavLink to='favorites' className={({isActive})=>isActive?"active":" "}><li><CiHeart />Избраные</li></NavLink>
      </>
    );
  } else if(user.role === 'admin'){
    roleMenu=(
      <>
        <NavLink to='sellerOverview' className={({isActive})=>isActive?"active":" "}><li><LuChartColumnBig />Обзор (seller)</li></NavLink>
        <NavLink to='myProduct' className={({isActive})=>isActive?"active":" "}><li><AiOutlineProduct />Мои товары(seller)</li></NavLink>
        <NavLink to='review' className={({isActive})=>isActive?"active":" "}><li><MdOutlineRateReview />Отзывы(seller)</li></NavLink>
        <NavLink to='sellerOrders' className={({isActive})=>isActive?"active":""}><li><LuClipboardList />Заказы(seller)</li></NavLink>
        <NavLink to='overview' className={({isActive})=>isActive?"active":" "}><li><IoHomeOutline />Обзор(user)</li></NavLink>
        <NavLink to='orders' className={({isActive})=>isActive?"active":" "}><li><LuClipboardList />Мои заказы(user)</li></NavLink>
        <NavLink to='location' className={({isActive})=>isActive?"active":" "}><li><IoLocationOutline />Адреса(user)</li></NavLink>
        <NavLink to='favorites' className={({isActive})=>isActive?"active":" "}><li><CiHeart />Избраные(user)</li></NavLink>

      </>
    )
  }

  return (
    <>
    <div className='wrapper'>
    <Header locationArea={'cabinet'} setIsOpenBurger={setIsOpenBurger}/>
    <div>
      
      <div className="profile-columns">
        <div className={`menu-options ${isOpenBurger?"is-open":''}` }>
          <ul className='nav-options'>

            {window.innerWidth<=767&&(
              <div className='burger-head'>
                
                <li><span ><Link to='/' className={`logo `}>House Staff</Link></span> <span className='burger-close' onClick={()=>setIsOpenBurger(false)}>+</span></li>

              </div>
            )}
            
            {roleMenu}
            <NavLink to='settings' className={({isActive})=>isActive?"active":" "}><li><IoSettingsOutline />Настройки</li></NavLink>
            {window.innerWidth<=767&&(
              <li className='burger-logout'>
                <button type='button' onClick={handleLogout}><IoExit />Выйти </button>
              </li>
            )}
          </ul>
        </div>
        <div className="info-desck">
          <Outlet context={{user,ordersData}}/>
        </div>
          </div>
    </div>
    
    </div>
      <Bottomer locationArea={'cabinet'} setIsOpenBurger={setIsOpenBurger}/>
    </>

  )
}
