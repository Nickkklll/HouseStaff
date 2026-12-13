import React, { useContext, useState } from 'react'
import { AppContext } from '../context';
import { apiUrl } from '../config';
import { FiPhone } from "react-icons/fi";
import { PiEnvelopeSimpleThin } from "react-icons/pi";
import { CiLocationOn } from "react-icons/ci";
import { capitalizeFirstLetter } from './ShowFullItem/card/productFormUtils';

export default function Contact() {
  const context = useContext(AppContext);
  const notify = context?.notify;
  const [mapMode, ] = useState('m');
  const [formData, setFormData] = useState({
    name:'',
    email:'',
    letter:''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFormData = (event) => {
    const { name, value } = event.target;
    setFormData(previous => ({ ...previous, [name]: value }));
  };

  const handleForm = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    const form = event.currentTarget;
    const name = capitalizeFirstLetter(formData.name.trim());
    const email = formData.email.trim();
    const letter = formData.letter.trim();

    if (!name || !email || !letter) {
      notify?.('Заполните все поля', 'error');
      const invalidField = !name ? 'name' : (!email ? 'email' : 'letter');
      form.elements.namedItem(invalidField)?.focus();
      return;
    }
    if ((name.match(/\p{L}/gu) || []).length < 2) {
      notify?.('Имя должно содержать не менее 2 букв', 'error');
      form.elements.namedItem('name')?.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      notify?.('Введите корректный email', 'error');
      form.elements.namedItem('email')?.focus();
      return;
    }
    if (letter.length < 10) {
      notify?.('Сообщение должно содержать не менее 10 символов', 'error');
      form.elements.namedItem('letter')?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const csrfResponse = await fetch(apiUrl('/auth/csrf'), {
        credentials: 'include'
      });
      if (!csrfResponse.ok) {
        throw new Error('Не удалось подготовить отправку');
      }
      const { csrfToken } = await csrfResponse.json();
      const response = await fetch(apiUrl('/contact'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        credentials: 'include',
        body: JSON.stringify({ name, email, letter })
      });
      let data = {};
      try {
        data = await response.json();
      } catch {
        data = {};
      }
      if (!response.ok) {
        throw new Error(data.message || 'Не удалось отправить сообщение');
      }
      notify?.(data.message || 'Сообщение отправлено', 'success');
      setFormData({ name: '', email: '', letter: '' });
    } catch (error) {
      notify?.(error.message || 'Не удалось отправить сообщение', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const mapBaseUrl = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d721.1278517692796!2d30.473205492981414!3d50.423676533457154!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40d4cec6475c4635%3A0x4d18e729bb25e495!2z0YPQuy4g0J_RgNC10L7QsdGA0LDQttC10L3RgdC60LDRjywgMTJh!5e0!3m2!1sru!2sua';
  const mapUrl = `${mapBaseUrl}&t=${mapMode}&z=17&hl=ru`;

  return (
    <div className='info-desck'>
    <div className="contact-wrapper">
      <h2>Контакты</h2>
      <div className="contact-block">
        <div className="contact">
          <ul>
            <li>
              <div className="contact-icon">
                  <FiPhone />
              </div>
              <p>+380983456789</p>
            </li>
            <li>
              <div className="contact-icon">
                <PiEnvelopeSimpleThin/>
              </div>
              <p>houseStaff@gmail.com</p>
            </li>
            <li>
              <div className="contact-icon">
                <CiLocationOn />
              </div>
              <p>г.Киев,ул. Преображенская,12</p>
            </li>
          </ul>
          <div className="time-of-work">

          <h3>Время работы</h3>
          <p>Понедельник - Пятница: 09:00 - 20:00</p>
          <p>Суббота - Воскресенье: 10:00 - 19:00</p>
          </div>
        </div>
        <div className="contact-map">
        
          <iframe title='Карта проезда к House Staff' src={mapUrl} allowFullScreen="" loading="lazy" referrerPolicy="strict-origin-when-cross-origin"></iframe>
        </div>
      </div>
      <div className="form-block  surface-card">
        <h3>Напишите нам </h3>
          <form className=' form-layout form-layout--compact' onSubmit={handleForm}>
    <div className="form-field">
       <input type="text" name="name" className='form-field form-input' placeholder='Ваше имя' value={formData.name} onChange={handleFormData} />
    </div>
    <div className="form-field">
     <input type="email" name="email" placeholder='Ваш email' value={formData.email} onChange={handleFormData} />
     </div>
    <div className="form-field">
       <textarea className="form-control" name="letter" id="letter" placeholder='Сообщение' value={formData.letter} onChange={handleFormData}></textarea>
    </div>           
            <button className='action-button' type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Отправка...' : 'Отправить'}
            </button>
          </form>
      </div>

    </div>
    </div>
  )
}
