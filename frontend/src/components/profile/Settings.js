
import React, { useState,useEffect, useRef, useContext } from "react";

import { useOutletContext } from "react-router-dom";
import { apiUrl } from "../../config";
import { AppContext } from "../../context";

export default function Settings() {
  const { user } = useOutletContext();
  const { notify } = useContext(AppContext);

  const [formData, setFormData] = useState({
    name: user.name || "",
    lastName: user.lastName || "",
    birthDate: user.birthDate || "",
    email: user.email || "",
    phone: user.phone || "",
  });
  const savedFormDataRef = useRef({
    name: user.name || "",
    lastName: user.lastName || "",
    birthDate: user.birthDate || "",
    email: user.email || "",
    phone: user.phone || "",
  });
  const [isPrivateEdit, setIsPrivateEdit] = useState(false);
  const [isEmailEdit, setIsEmailEdit] = useState(false);
  const [isPhoneEdit, setIsPhoneEdit] = useState(false);


  const phoneInputRef = useRef(null);
  const emailInputRef= useRef(null);
  const privateInputRef=useRef(null); 
  useEffect(()=>{
    isPhoneEdit&&phoneInputRef.current?.focus();
 

   },[isPhoneEdit])
   
  useEffect(()=>{
  
    isEmailEdit&&emailInputRef.current?.focus();
  
   },[isEmailEdit])
     useEffect(()=>{
   
    isPrivateEdit&&privateInputRef.current?.focus();
   },[isPrivateEdit])
  async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const handleFormData = new FormData(form);
  
    
    const registrationData = Object.fromEntries(handleFormData.entries());
      

      const isIdent = Object.entries(registrationData).every(
        ([key, value]) => value === savedFormDataRef.current[key]
      );
      if(isIdent){
      setIsPrivateEdit(false);
      setIsEmailEdit(false);
      setIsPhoneEdit(false);
        notify("Нет изменений");
        return
      }
         

    try {
      const csrfResponse = await fetch(apiUrl("/auth/csrf"), {
        credentials: "include",
      });
      if (!csrfResponse.ok) {
        throw new Error("Не удалось получить CSRF-токен");
      }

      const { csrfToken } = await csrfResponse.json();

      const response = await fetch(apiUrl("/me"), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfToken,
        },
        credentials: "include",
        body: JSON.stringify(registrationData),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Не удалось изменить данные");
      }

      const savedFormData = {
        name: data.user.name || "",
        lastName: data.user.lastName || "",
        birthDate: data.user.birthDate || "",
        email: data.user.email || "",
        phone: data.user.phone || "",
      };
      savedFormDataRef.current = savedFormData;
      setFormData(savedFormData);
      setIsPrivateEdit(false);
      setIsEmailEdit(false);
      setIsPhoneEdit(false);
      notify("Данные сохранены");
    } catch (error) {
      notify(error.message || "Не удалось сохранить", "error");
    }
  }
  async function authorizationUser(event, formData) {
    const form = event.currentTarget;

    const loginData = {
      login: user.login,
      password: formData.get("oldPassword"),
    };

    try {
      const csrfResponse = await fetch(apiUrl("/auth/csrf"), {
        credentials: "include",
      });
      if (!csrfResponse.ok) throw new Error("Не удалось проверить пароль");
      const { csrfToken } = await csrfResponse.json();

      const response = await fetch(apiUrl("/auth/login"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfToken,
        },
        credentials: "include",
        body: JSON.stringify(loginData),
      });

      const data = await response.json();
      if (!response.ok) {
        notify(data.message || "Пароль неверный", "error");
        return false;
      }
      form.reset();
      return true;
    } catch (error) {
      notify(error.message || "Не удалось проверить пароль", "error");
      return false;
    }
  }
  async function changePassword(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const isAuthorized = await authorizationUser(event, formData);
    if (!isAuthorized) return;
    try {
    const csrfResponse = await fetch(apiUrl("/auth/csrf"), {
      credentials: "include",
    });
    if (!csrfResponse.ok) throw new Error("Не удалось получить CSRF-токен");
    const { csrfToken } = await csrfResponse.json();
    const newPassResponse = await fetch(apiUrl("/me/password"), {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken,
      },
      credentials: "include",
      body: JSON.stringify({ newPassword: formData.get("newPassword") }),
    });

    const newPassData = await newPassResponse.json();
      if (!newPassResponse.ok) {
        throw new Error(newPassData.message || "Не удалось изменить пароль");
      }
      notify("Пароль изменён");
    } catch (error) {
      notify(error.message || "Не удалось изменить пароль", "error");
    }
  }
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  }
  function cancelChange(fields,setEditing){
    setFormData((current)=>{
      const restored = {...current};
      fields.forEach((field)=>{
        restored[field]=savedFormDataRef.current[field];
      })
      return restored;
    }) 
    setEditing(false); 
  }
  return (
    <div className="cabinet_settings">
      <h2>Настройки аккаунта</h2>
      <div className="settings_block">
        <div className="surface-card personal-information">
          <h3>Личная информация</h3>
          <form className="form-layout form-layout--stacked" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="name">Имя</label>
              <input
                className={isPrivateEdit ? "form-input--editing" : ""}
              ref={privateInputRef}
                type="text"
                name="name"
                id="name"
                disabled={!isPrivateEdit}
                onChange={handleChange}
                value={formData.name}
              />
            </div>
            <div className="form-field">
              <label htmlFor="lastName">Фамилия</label>
              <input
                className={isPrivateEdit ? "form-input--editing" : ""}
                type="text"
                name="lastName"
                id="lastName"
                disabled={!isPrivateEdit}
                onChange={handleChange}
                value={formData.lastName}
              />
            </div>
            <div className="form-field">
              <label htmlFor="birthDate">День рождения</label>
              <input
                className={isPrivateEdit ? "form-input--editing" : ""}
                type="date"
                name="birthDate"
                id="birthDate"
                disabled={!isPrivateEdit}
                onChange={handleChange}
                value={formData.birthDate || ""}
              />
            </div>

            {isPrivateEdit ? (
              <div className="form-actions form-actions--spread">
                <input className="action-button " type="submit" value={"Сохранить изменения"} />
                <button type="button" className="action-button white-button"  onClick={()=>cancelChange(['name','lastName','birthDate'], setIsPrivateEdit)} >Отмена</button>

              </div>
            ) : (
              <button
                type="button"
                className="action-button white-button"
                onClick={() => setIsPrivateEdit(!isPrivateEdit)}
              >
                Радактировать
              </button>
            )}
          </form>
        </div>
        <div className="surface-card contact-information">
          <h3>Электронная почта и Телефон</h3>
          <div className="contact-rows">
            <div className="contact-item">
              <form className="form-layout form-layout--two-columns" onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="e-mail">Текущий e-mail:</label>
                <input
                ref={emailInputRef}
                 className={isEmailEdit ? "form-input--editing" : ""}
                  id="e-mail"
                  type="text"
                  name="email"
                  disabled={!isEmailEdit}
                  onChange={handleChange}
                  value={formData.email}
                />
              </div>
              <div className="form-actions form-actions--right">
                {isEmailEdit ? (
                  <>
                    <input  className='action-button' type="submit" value={"Подтвердить"}></input>
                    <button className=" action-button white-button"
                      type="button"
                      onClick={() =>cancelChange(['email'],setIsEmailEdit) }
                    >

                      Отмена
                    </button>
                  </>
                ) : (
                  <button
                  className=" action-button white-button"
                    type="button"
                    onClick={() => setIsEmailEdit(!isEmailEdit)}
                  >
                    Изменить
                  </button>
                )}

              </div>
              </form>
            </div>
            <div className="contact-item">
              <form className="form-layout form-layout--two-columns" onSubmit={handleSubmit}>
                <div className="form-field">
                <label htmlFor="phone">Телефон:</label>
                <input
                ref={phoneInputRef}
                className={isPhoneEdit ? "form-input--editing" : ""}
                id="phone"
                  type="tel"
                  name="phone"
                  maxLength={13}
                  autoComplete="tel"
                  disabled={!isPhoneEdit}
                  onChange={handleChange}
                  value={formData.phone}
                />
                  
                </div>
                <div className="form-actions form-actions--right">
                {isPhoneEdit ? (
                  <>
                    <input  className=" action-button " type="submit" value={"Подтвердить"}></input>
                    <button className=" action-button white-button"
                      type="button"
                      onClick={(e) => cancelChange(["phone"],setIsPhoneEdit)}
                    >
                    Отмена
                    </button>
                  </>
                ) : (
                  <button  className=" action-button white-button"
                    type="button"
                    onClick={() => setIsPhoneEdit(!isPhoneEdit)}
                  >
                    Изменить
                  </button>
                )}

                </div>
              </form>
            </div>
          </div>
        </div>
        <div className="surface-card security-block">
          <h3>Изменить пароль</h3>
       
            <form className="form-layout form-layout--compact" onSubmit={changePassword}>
              <div className="form-field">
              <label htmlFor="oldPass">Старый пароль</label>
              <input type="password" name="oldPassword" required />

              </div>
              <div className="form-field">
              <label htmlFor="newPass">Новый пароль</label>
              <input type="password" name="newPassword" required />

              </div>
              <div className="form-actions form-actions--spread">
              <input className="action-button white-button" type="submit" value={"Изменить"} />
              </div>
            </form>
         
        </div>
      </div>
    </div>
  );
}
