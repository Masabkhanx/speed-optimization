import { Image } from '@/components/ui/image';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useTranslation } from 'next-i18next';
import { useEffect, useState, useRef } from 'react';
import Link from '../ui/link';
import { useAtom } from 'jotai';
import { authorizationAtom } from '@/store/authorization-atom';
import { useUser } from '@/framework/user';
import { avatarPlaceholder } from '@/lib/placeholders';
import { useSettings } from '@/framework/settings';
import { useRouter } from 'next/router';
import Spinner from '../ui/loaders/spinner/spinner';

const chatbotIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="98" height="98" viewBox="0 0 98 98" fill="none">
<path d="M20.4167 37.7708H19.3836C13.7608 37.7708 9.1875 42.3482 9.1875 47.971V58.1997C9.1875 63.8225 13.7608 68.3958 19.3836 68.3958H20.4167C24.3571 68.3958 27.5625 65.1904 27.5625 61.25V44.9166C27.5625 40.9762 24.3571 37.7708 20.4167 37.7708ZM78.6164 37.7708H77.5833C73.6429 37.7708 70.4375 40.9762 70.4375 44.9166V61.25C70.4375 65.1904 73.6429 68.3958 77.5833 68.3958H78.6164C84.2392 68.3958 88.8125 63.8225 88.8125 58.1997V47.971C88.8125 42.3482 84.2392 37.7708 78.6164 37.7708Z" fill="#91CAFE"/>
<path d="M65.3333 25.5208H32.6667C26.465 25.5208 21.4375 30.5483 21.4375 36.75V65.3333C21.4375 71.535 26.465 76.5625 32.6667 76.5625H65.3333C71.535 76.5625 76.5625 71.535 76.5625 65.3333V36.75C76.5625 30.5483 71.535 25.5208 65.3333 25.5208Z" fill="#C8E4FE"/>
<path d="M40.8333 52.0625C39.1428 52.0625 37.7708 50.6905 37.7708 49V44.9167C37.7708 43.2262 39.1428 41.8542 40.8333 41.8542C42.5238 41.8542 43.8958 43.2262 43.8958 44.9167V49C43.8958 50.6905 42.5238 52.0625 40.8333 52.0625ZM88.8125 47.971V58.1998C88.8125 63.8225 84.2392 68.3958 78.6164 68.3958H77.5833C77.4772 68.3958 77.3792 68.3673 77.273 68.3632C75.7785 79.8823 65.9295 88.8125 54.0103 88.8125H48.9959C47.3054 88.8125 45.9334 87.4405 45.9334 85.75C45.9334 84.0595 47.3054 82.6875 48.9959 82.6875H54.0103C59.3594 82.6875 64.0879 80.2048 67.277 76.391C66.6441 76.5013 65.9989 76.5625 65.3333 76.5625H32.6667C27.489 76.5625 23.1607 73.0223 21.8703 68.2448C21.4008 68.3428 20.9148 68.3958 20.4167 68.3958H19.3836C13.7608 68.3958 9.1875 63.8225 9.1875 58.1998V47.971C9.1875 42.9934 12.7767 38.8529 17.5012 37.9628C18.9589 21.854 32.5197 9.1875 49 9.1875C65.4803 9.1875 79.0411 21.854 80.4988 37.9628C85.2233 38.8529 88.8125 42.9934 88.8125 47.971ZM21.4375 44.9167C21.4375 44.3532 20.9802 43.8958 20.4167 43.8958H19.3836C17.1378 43.8958 15.3125 45.7211 15.3125 47.971V58.1998C15.3125 60.4456 17.1378 62.2708 19.3836 62.2708H20.4167C20.9802 62.2708 21.4375 61.8135 21.4375 61.25V44.9167ZM27.7748 26.6887C29.2612 25.9618 30.9068 25.5208 32.6667 25.5208H65.3333C67.0973 25.5208 68.7429 25.9659 70.2252 26.6887C65.6437 19.8368 57.8404 15.3125 49 15.3125C40.1596 15.3125 32.3523 19.8368 27.7748 26.6887ZM65.3333 70.4375C68.1468 70.4375 70.4375 68.1468 70.4375 65.3333V36.75C70.4375 33.9366 68.1468 31.6458 65.3333 31.6458H32.6667C29.8533 31.6458 27.5625 33.9366 27.5625 36.75V65.3333C27.5625 68.1468 29.8533 70.4375 32.6667 70.4375H65.3333ZM82.6875 47.971C82.6875 45.7252 80.8623 43.8958 78.6164 43.8958H77.5833C77.0198 43.8958 76.5625 44.3532 76.5625 44.9167V61.25C76.5625 61.8135 77.0198 62.2708 77.5833 62.2708H78.6164C80.8623 62.2708 82.6875 60.4456 82.6875 58.1998V47.971ZM57.1667 41.8542C55.4762 41.8542 54.1042 43.2262 54.1042 44.9167V49C54.1042 50.6905 55.4762 52.0625 57.1667 52.0625C58.8572 52.0625 60.2292 50.6905 60.2292 49V44.9167C60.2292 43.2262 58.8572 41.8542 57.1667 41.8542ZM53.0833 58.1875H44.9167C43.2262 58.1875 41.8542 59.5595 41.8542 61.25C41.8542 62.9405 43.2262 64.3125 44.9167 64.3125H53.0833C54.7738 64.3125 56.1458 62.9405 56.1458 61.25C56.1458 59.5595 54.7738 58.1875 53.0833 58.1875Z" fill="#494249"/>
</svg>`;

const chatbotColorIcon = `<svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.25 15.8125H5.68075C2.5825 15.8125 0.0625 18.3348 0.0625 21.433V27.0692C0.0625 30.1675 2.5825 32.6875 5.68075 32.6875H6.25C8.42125 32.6875 10.1875 30.9212 10.1875 28.75V19.75C10.1875 17.5787 8.42125 15.8125 6.25 15.8125ZM38.3192 15.8125H37.75C35.5787 15.8125 33.8125 17.5787 33.8125 19.75V28.75C33.8125 30.9212 35.5787 32.6875 37.75 32.6875H38.3192C41.4175 32.6875 43.9375 30.1675 43.9375 27.0692V21.433C43.9375 18.3348 41.4175 15.8125 38.3192 15.8125Z" fill="#91CAFE"/><path d="M31 9.0625H13C9.58274 9.0625 6.8125 11.8327 6.8125 15.25V31C6.8125 34.4173 9.58274 37.1875 13 37.1875H31C34.4173 37.1875 37.1875 34.4173 37.1875 31V15.25C37.1875 11.8327 34.4173 9.0625 31 9.0625Z" fill="#C8E4FE"/><path d="M17.5 23.6875C16.5685 23.6875 15.8125 22.9315 15.8125 22V19.75C15.8125 18.8185 16.5685 18.0625 17.5 18.0625C18.4315 18.0625 19.1875 18.8185 19.1875 19.75V22C19.1875 22.9315 18.4315 23.6875 17.5 23.6875ZM43.9375 21.433V27.0692C43.9375 30.1675 41.4175 32.6875 38.3192 32.6875H37.75C37.6915 32.6875 37.6375 32.6717 37.579 32.6695C36.7555 39.0167 31.3285 43.9375 24.7607 43.9375H21.9977C21.0662 43.9375 20.3102 43.1815 20.3102 42.25C20.3102 41.3185 21.0662 40.5625 21.9977 40.5625H24.7607C27.7082 40.5625 30.3137 39.1945 32.071 37.093C31.7222 37.1537 31.3667 37.1875 31 37.1875H13C10.147 37.1875 7.762 35.2367 7.051 32.6042C6.79225 32.6582 6.5245 32.6875 6.25 32.6875H5.68075C2.5825 32.6875 0.0625 30.1675 0.0625 27.0692V21.433C0.0625 18.6902 2.04025 16.4087 4.6435 15.9182C5.44675 7.042 12.919 0.0625 22 0.0625C31.081 0.0625 38.5532 7.042 39.3565 15.9182C41.9597 16.4087 43.9375 18.6902 43.9375 21.433ZM6.8125 19.75C6.8125 19.4395 6.5605 19.1875 6.25 19.1875H5.68075C4.44325 19.1875 3.4375 20.1932 3.4375 21.433V27.0692C3.4375 28.3067 4.44325 29.3125 5.68075 29.3125H6.25C6.5605 29.3125 6.8125 29.0605 6.8125 28.75V19.75ZM10.3045 9.706C11.1235 9.3055 12.0302 9.0625 13 9.0625H31C31.972 9.0625 32.8787 9.30775 33.6955 9.706C31.171 5.9305 26.8712 3.4375 22 3.4375C17.1287 3.4375 12.8267 5.9305 10.3045 9.706ZM31 33.8125C32.5502 33.8125 33.8125 32.5502 33.8125 31V15.25C33.8125 13.6997 32.5502 12.4375 31 12.4375H13C11.4497 12.4375 10.1875 13.6997 10.1875 15.25V31C10.1875 32.5502 11.4497 33.8125 13 33.8125H31ZM40.5625 21.433C40.5625 20.1955 39.5567 19.1875 38.3192 19.1875H37.75C37.4395 19.1875 37.1875 19.4395 37.1875 19.75V28.75C37.1875 29.0605 37.4395 29.3125 37.75 29.3125H38.3192C39.5567 29.3125 40.5625 28.3067 40.5625 27.0692V21.433ZM26.5 18.0625C25.5685 18.0625 24.8125 18.8185 24.8125 19.75V22C24.8125 22.9315 25.5685 23.6875 26.5 23.6875C27.4315 23.6875 28.1875 22.9315 28.1875 22V19.75C28.1875 18.8185 27.4315 18.0625 26.5 18.0625ZM24.25 27.0625H19.75C18.8185 27.0625 18.0625 27.8185 18.0625 28.75C18.0625 29.6815 18.8185 30.4375 19.75 30.4375H24.25C25.1815 30.4375 25.9375 29.6815 25.9375 28.75C25.9375 27.8185 25.1815 27.0625 24.25 27.0625Z" fill="#494249"/></svg>`;

const chatbotArrow = `<svg width="50" height="50" viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M25.0013 35C26.4596 35 27.918 34.4375 29.0221 33.3334L42.6055 19.75C43.2096 19.1459 43.2096 18.1459 42.6055 17.5417C42.0013 16.9375 41.0013 16.9375 40.3971 17.5417L26.8138 31.125C25.8138 32.125 24.1888 32.125 23.1888 31.125L9.60547 17.5417C9.0013 16.9375 8.0013 16.9375 7.39714 17.5417C6.79297 18.1459 6.79297 19.1459 7.39714 19.75L20.9805 33.3334C22.0846 34.4375 23.543 35 25.0013 35Z" fill="white"/>
</svg>`;

const threeDotIcon = `<svg width="29" height="31" viewBox="0 0 29 31" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M16.7947 15.5C16.7895 15.0162 16.6506 14.5449 16.3955 14.1454C16.1403 13.7458 15.7803 13.4359 15.3607 13.2545C14.9411 13.0732 14.4807 13.0286 14.0375 13.1264C13.5942 13.2241 13.188 13.4598 12.8698 13.8038C12.5515 14.1479 12.3357 14.5848 12.2492 15.0597C12.1628 15.5346 12.2097 16.0262 12.3841 16.4726C12.5585 16.919 12.8525 17.3004 13.2291 17.5686C13.6058 17.8368 14.0482 17.98 14.5008 17.98C14.8038 17.9784 15.1035 17.9129 15.3829 17.7874C15.6622 17.6618 15.9156 17.4786 16.1287 17.2483C16.3417 17.018 16.5102 16.745 16.6245 16.445C16.7388 16.145 16.7966 15.8239 16.7947 15.5ZM16.7947 7.2664C16.7895 6.78265 16.6506 6.31133 16.3955 5.91177C16.1403 5.51221 15.7803 5.20227 15.3607 5.02094C14.9411 4.83962 14.4807 4.79502 14.0375 4.89277C13.5942 4.99051 13.188 5.22622 12.8698 5.57024C12.5515 5.91426 12.3357 6.3512 12.2492 6.82609C12.1628 7.30097 12.2097 7.79257 12.3841 8.23901C12.5585 8.68545 12.8525 9.06678 13.2291 9.33501C13.6058 9.60323 14.0482 9.74637 14.5008 9.7464C14.8039 9.74518 15.1038 9.68 15.3833 9.5546C15.6628 9.42919 15.9164 9.24603 16.1295 9.01562C16.3426 8.7852 16.5111 8.51208 16.6253 8.2119C16.7394 7.91173 16.797 7.59042 16.7947 7.2664ZM16.7947 23.7336C16.7895 23.2498 16.6506 22.7785 16.3955 22.379C16.1403 21.9794 15.7803 21.6695 15.3607 21.4881C14.9411 21.3068 14.4807 21.2622 14.0375 21.36C13.5942 21.4577 13.188 21.6934 12.8698 22.0374C12.5515 22.3815 12.3357 22.8184 12.2492 23.2933C12.1628 23.7682 12.2097 24.2598 12.3841 24.7062C12.5585 25.1526 12.8525 25.534 13.2291 25.8022C13.6058 26.0704 14.0482 26.2136 14.5008 26.2136C14.8041 26.2132 15.1044 26.1486 15.3842 26.0235C15.6641 25.8984 15.918 25.7152 16.1312 25.4846C16.3445 25.2541 16.513 24.9806 16.6268 24.6801C16.7407 24.3795 16.7977 24.0578 16.7947 23.7336Z" fill="white"/>
</svg>`;

const chatbotCloseIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M11.9219 22C17.4219 22 21.9219 17.5 21.9219 12C21.9219 6.5 17.4219 2 11.9219 2C6.42188 2 1.92188 6.5 1.92188 12C1.92187 17.5 6.42188 22 11.9219 22Z" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M7.92188 12H15.9219" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const sendIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.51124 4.23001L18.0712 8.51001C21.9112 10.43 21.9112 13.57 18.0712 15.49L9.51124 19.77C3.75124 22.65 1.40124 20.29 4.28124 14.54L5.15124 12.81C5.37124 12.37 5.37124 11.64 5.15124 11.2L4.28124 9.46001C1.40124 3.71001 3.76124 1.35001 9.51124 4.23001Z" stroke="#4361EE" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.44141 12H10.8414" stroke="#4361EE" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const chatBoxArrow = `<svg width="40" height="31" viewBox="0 0 40 31" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M40 3C40 1.34315 38.6569 0 37 0H3.94709C1.06944 0 -0.157394 3.65886 2.13859 5.3936L35.1915 30.3669C37.1679 31.8602 40 30.4503 40 27.9733V3Z" fill="#DEE2E6"/></svg>`;

const tick = `<svg width="15" height="9" viewBox="0 0 15 9" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13.1982 0.35284C13.4725 0.0425064 13.9465 0.0141168 14.2568 0.288387C14.5672 0.562712 14.5966 1.03663 14.3223 1.34698L8.31151 8.14679C8.16916 8.30766 7.96481 8.39972 7.74999 8.39972C7.53492 8.39962 7.32979 8.30708 7.18749 8.14581L5.75097 6.51788L4.31151 8.14679C4.16916 8.30766 3.96481 8.39972 3.74999 8.39972C3.53492 8.39962 3.32978 8.30708 3.18749 8.14581L0.187489 4.74639C-0.086533 4.43582 -0.0566329 3.96186 0.253896 3.6878C0.564418 3.41381 1.03841 3.44284 1.31249 3.75323L3.74999 6.5169L5.14843 4.93292C5.16921 4.9052 5.19369 4.87995 5.21874 4.85479L9.19823 0.35284C9.47254 0.0425133 9.94647 0.014129 10.2568 0.288387C10.5672 0.562711 10.5966 1.03663 10.3223 1.34698L6.75194 5.38507L7.74999 6.5169L13.1982 0.35284Z" fill="#4361EE"/></svg>`;

const whatsappIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M24 11.7106C24 18.178 18.7035 23.421 12.1699 23.421C10.088 23.421 8.13184 22.8887 6.43249 21.954L0 24L2.04536 17.7782C0.956204 16.0062 0.339741 13.9363 0.339741 11.7106C0.339741 5.24297 5.63626 0 12.1699 0C18.7035 -8.49534e-06 24 5.24296 24 11.7106Z" fill="white"/><path d="M22.0904 11.6836C22.0904 17.0793 17.6717 21.4533 12.2209 21.4533C10.1938 21.4533 8.30951 20.8483 6.74214 19.8109L2.97775 21.0429L4.0895 17.2218C2.99332 15.6478 2.35156 13.74 2.35156 11.6837C2.35156 6.288 6.77025 1.91399 12.2209 1.91399C17.6717 1.91398 22.0904 6.28799 22.0904 11.6836Z" fill="#25D366"/><path d="M9.18217 6.83627L10.3261 9.23259C10.421 9.4314 10.3974 9.66581 10.2648 9.84221L9.46292 10.9088C9.35782 11.0486 9.34862 11.2374 9.43947 11.3866C9.8581 12.0745 11.185 13.9743 13.4566 14.7255C13.6031 14.7739 13.7646 14.7282 13.8617 14.6093L14.8119 13.446C14.9881 13.2303 15.2913 13.1636 15.5431 13.2852L17.8142 14.3819C18.0208 14.4816 18.1519 14.6893 18.1519 14.9168V15.268C18.1519 15.5447 18.077 15.8169 17.9321 16.0535C17.5045 16.7515 16.3851 17.9234 13.8923 17.1306C13.6887 17.0659 13.4842 17.0136 13.2857 16.9348C12.147 16.4822 8.64647 15.195 6.55563 10.5041C6.48574 10.3472 6.43392 10.1832 6.4017 10.0148C6.28109 9.38439 6.172 7.92321 7.40142 6.8236C7.6378 6.61218 7.94527 6.49534 8.26385 6.49534H8.63852C8.8711 6.49536 9.08281 6.62812 9.18217 6.83627Z" fill="#FFFFFD"/></svg>`;

function formatMessageContent(content: string) {
  if (!content) return '';

  
  const lineBreakPlaceholder = '##LINE_BREAK_PLACEHOLDER##';
  content = content.replace(/^#{1,6}\s*/gm, '');
  content = content.replace(/\n/g, lineBreakPlaceholder);

  const lines = content.split(lineBreakPlaceholder);
  let inNumberedList = false;
  let inBulletList = false;
  let formattedLines = [];
  let numberedItems = [];
  let bulletItems = [];

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim();

    if (line === '' && (inNumberedList || inBulletList)) {
      continue;
    }

    const numberedListMatch = line.match(/^(\d+)\.\s+(.*?)$/);
    if (numberedListMatch) {
      if (!inNumberedList) {
        inNumberedList = true;
        numberedItems = [];
      }

      numberedItems.push(numberedListMatch[2]);

      if (
        i === lines.length - 1 ||
        !lines[i + 1].trim().match(/^(\d+)\.\s+(.*?)$/)
      ) {
        formattedLines.push('<ol>');
        numberedItems.forEach((item, index) => {
          formattedLines.push(`<li>${item}</li>`);
        });
        formattedLines.push('</ol>');

        inNumberedList = false;
        numberedItems = [];
      }
      continue;
    }

    const bulletListMatch = line.match(/^[\*\-]\s+(.*?)$/);
    if (bulletListMatch) {
      if (!inBulletList) {
        inBulletList = true;
        bulletItems = [];
      }

      bulletItems.push(bulletListMatch[1]);

      if (
        i === lines.length - 1 ||
        !lines[i + 1].trim().match(/^[\*\-]\s+(.*?)$/)
      ) {
        formattedLines.push('<ul>');
        bulletItems.forEach((item) => {
          formattedLines.push(`<li>${item}</li>`);
        });
        formattedLines.push('</ul>');

        inBulletList = false;
        bulletItems = [];
      }
      continue;
    }

    if (inNumberedList) {
      formattedLines.push('<ol>');
      numberedItems.forEach((item, index) => {
        formattedLines.push(`<li>${item}</li>`);
      });
      formattedLines.push('</ol>');
      inNumberedList = false;
      numberedItems = [];
    }

    if (inBulletList) {
      formattedLines.push('<ul>');
      bulletItems.forEach((item) => {
        formattedLines.push(`<li>${item}</li>`);
      });
      formattedLines.push('</ul>');
      inBulletList = false;
      bulletItems = [];
    }

    if (line !== '') {
      formattedLines.push(line);
    }
  }

  let formattedContent = formattedLines.join(lineBreakPlaceholder);

  formattedContent = formattedContent.replace(
    new RegExp(`${lineBreakPlaceholder}${lineBreakPlaceholder}+`, 'g'),
    '</p><p>',
  );

  formattedContent = formattedContent.replace(
    new RegExp(lineBreakPlaceholder, 'g'),
    '<br>',
  );

  formattedContent = formattedContent.replace(
    /\*\*(.*?)\*\*/g,
    '<strong>$1</strong>',
  );
  formattedContent = formattedContent.replace(
    /__(.*?)__/g,
    '<strong>$1</strong>',
  );

  formattedContent = formattedContent.replace(/\*([^\*]*?)\*/g, '<em>$1</em>');
  formattedContent = formattedContent.replace(/_([^_]*?)_/g, '<em>$1</em>');

  formattedContent = formattedContent.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>',
  );

  formattedContent = formattedContent.replace(/<p>\s*<\/p>/g, '');

  if (
    !formattedContent.startsWith('<p>') &&
    !formattedContent.startsWith('<ul>') &&
    !formattedContent.startsWith('<ol>')
  ) {
    formattedContent = '<p>' + formattedContent + '</p>';
  }

  return formattedContent;
}

const formatDate = (type: string, time: string) => {
  const now = new Date(Number(time));
  if (type == 'Bot') {
    const datePart = now.toLocaleString('en-US', {
      month: 'long',
      day: 'numeric',
    });
    const timePart = now.toLocaleString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });

    return `${datePart} at ${timePart}`;
  } else {
    const datePart = now.toLocaleString('en-US', {
      month: 'long',
      day: 'numeric',
    });
    const timePart = now.toLocaleString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });

    return `${timePart}`;
  }
};



type FAQ = {
  id: number | string;
  faq_title: string;
  faq_description?: string;
};

type Message = {
  id: number | string;
  sender: string;
  text: string;
  faqs?: FAQ[]; 
};

type WhatsappSettingInterface = {
  site_base_url?: string;
  greeting_message?: string | undefined;
}

const relativeButtonTextJSON = {
  "ar": {
    "pricing": "التسعير",
    "faq": "الأسئلة الشائعة"
  },
  "da": {
    "pricing": "Priser",
    "faq": "Ofte stillede spørgsmål"
  },
  "de": {
    "pricing": "Preise",
    "faq": "FAQs"
  },
  "es": {
    "pricing": "Precios",
    "faq": "Preguntas frecuentes"
  },
  "fr": {
    "pricing": "Tarifs",
    "faq": "FAQ"
  },
  "it": {
    "pricing": "Prezzi",
    "faq": "Domande frequenti"
  },
  "ja": {
    "pricing": "料金",
    "faq": "よくある質問"
  },
  "ko": {
    "pricing": "가격",
    "faq": "자주 묻는 질문"
  },
  "nb": {
    "pricing": "Priser",
    "faq": "Vanlige spørsmål"
  },
  "nl": {
    "pricing": "Prijzen",
    "faq": "Veelgestelde vragen"
  },
  "pl": {
    "pricing": "Cennik",
    "faq": "FAQ"
  },
  "ru": {
    "pricing": "Цены",
    "faq": "Вопросы и ответы"
  },
  "tr": {
    "pricing": "Fiyatlar",
    "faq": "SSS"
  },
  "zh": {
    "pricing": "价格",
    "faq": "常见问题"
  },
  "pt": {
    "pricing": "Preços",
    "faq": "Perguntas frequentes"
  },
  "zh-Hant": {
    "pricing": "價格",
    "faq": "常見問題"
  }
}


const relativeTextJson = {
  "ar": {
    "pricing": "أرني تفاصيل التسعير.",
    "faq": "إليك بعض الأسئلة الشائعة:"
  },
  "da": {
    "pricing": "Vis mig prisdetaljerne.",
    "faq": "Her er nogle ofte stillede spørgsmål:"
  },
  "de": {
    "pricing": "Zeig mir die Preisinformationen.",
    "faq": "Hier sind einige häufig gestellte Fragen:"
  },
  "es": {
    "pricing": "Muéstrame los detalles de precios.",
    "faq": "Aquí hay algunas preguntas frecuentes:"
  },
  "fr": {
    "pricing": "Montrez-moi les détails des prix.",
    "faq": "Voici quelques questions fréquemment posées :"
  },
  "it": {
    "pricing": "Mostrami i dettagli dei prezzi.",
    "faq": "Ecco alcune domande frequenti:"
  },
  "ja": {
    "pricing": "料金の詳細を見せてください。",
    "faq": "よくある質問はこちらです:"
  },
  "ko": {
    "pricing": "가격 세부 정보를 보여주세요.",
    "faq": "자주 묻는 질문은 다음과 같습니다:"
  },
  "nb": {
    "pricing": "Vis meg prisdetaljene.",
    "faq": "Her er noen vanlige spørsmål:"
  },
  "nl": {
    "pricing": "Toon me de prijsdetails.",
    "faq": "Hier zijn enkele veelgestelde vragen:"
  },
  "pl": {
    "pricing": "Pokaż mi szczegóły cenowe.",
    "faq": "Oto kilka często zadawanych pytań:"
  },
  "ru": {
    "pricing": "Покажите мне детали ценообразования.",
    "faq": "Вот некоторые часто задаваемые вопросы:"
  },
  "tr": {
    "pricing": "Bana fiyatlandırma detaylarını göster.",
    "faq": "İşte bazı sık sorulan sorular:"
  },
  "zh": {
    "pricing": "给我看看价格详情。",
    "faq": "以下是一些常见问题："
  },
  "pt": {
    "pricing": "Mostre-me os detalhes de preços.",
    "faq": "Aqui estão algumas perguntas frequentes:"
  },
  "zh-Hant": {
    "pricing": "給我看看價格詳情。",
    "faq": "以下是一些常見問題："
  }
}



export default function ChatBot() {
  const { t } = useTranslation('common');
  const router = useRouter();
  const language = Cookies.get('NEXT_LOCALE');
  const routeLang = router.locale;
  const initialLanguage = language || routeLang || 'en';
  const [chatId, setChatId] = useState(localStorage.getItem("chat_id"))
  const type = 'Bot';
  const time = new Date().getTime().toString();
  const startDate = formatDate(type, time);

  const [messages, setMessages] = useState<Message[]>([]);
  const [faqBtnText, setFaqBtnText] = useState('');
  const [whatsappBtnText, setWhatsappBtnText] = useState('');
  const [pricingBtnText, setPricingBtnText] = useState('');

  const [recomendations, setRecomendations] = useState([
    {
      text: pricingBtnText|| '💰 Pricing',
      value: 'pricing',
    },
    {
      text: faqBtnText || '🙋‍♂️ FAQs',
      value: 'faq',
    },
  ]);
  const [input, setInput] = useState('');
  const [prompt, setPrompt] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingSummary, setLoadingSummary] = useState<boolean>(false);
  const { settings, isLoading } = useSettings();
  const [whatsappSetting, setWhatsappSetting] = useState<WhatsappSettingInterface>({});
  const [summaryText, setSummaryText] = useState<string>('');
  const { me } = useUser();
  const savedCurrency = typeof window !== "undefined"
    ? localStorage.getItem("user_currency")
    : null;
  const currency = savedCurrency ?? me?.profile?.user_currency ?? "USD";
  //const currency = settings?.user_currency ?? settings?.currency;

  const sendMessage = async () => {
    if (!input.trim()) return;

    const newMessage: Message = {
      id: Date.now() + Math.random(),
      sender: 'You',
      text: input.trim(),
    };

    setMessages((prev) => {
      const updated = [...prev, newMessage];
      localStorage.setItem("chatMessages", JSON.stringify(updated));
      return updated;
    });

    setInput('');
    setLoading(true);

    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/chatbot/chat`,
        {
          message: newMessage.text,
          session_id: chatId,
          language: initialLanguage,
          currency: currency,
        }
      );

      const botReply = response?.data?.reply;

      setMessages((prev) => {
        const updated = [
          ...prev,
          {
            id: Date.now() + Math.random(),
            sender: 'Bot',
            text: botReply?.length
              ? botReply
              : "Sorry, I didn't understand that.",
          },
        ];
        localStorage.setItem("chatMessages", JSON.stringify(updated));
        return updated;
      });
    } catch (error) {
      console.error('Error posting data:', error);

      setMessages((prev) => {
        const updated = [
          ...prev,
          {
            id: Date.now() + Math.random(),
            sender: 'Bot',
            text: 'Something went wrong. Please try again.',
          },
        ];
        localStorage.setItem("chatMessages", JSON.stringify(updated));
        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  const UserQuestion = ({ text, time }: { text: string; time: string }) => {
    const [isAuthorize] = useAtom(authorizationAtom);
    const type = 'You';
    const replyDate = formatDate(type, time);
    const { me } = useUser();

    return (
      <div className="chatbot_chat_row">
        <div className="chatbot_chat_element_wrap">
          <div className="chatbot_msg_top_name">Bot</div>
          <div className="chatbot_msg_box">
            <span dangerouslySetInnerHTML={{ __html: text }}></span>
            {/* <span
              className="chat_arrow"
              dangerouslySetInnerHTML={{ __html: chatBoxArrow }}
            ></span> */}
            <div className="chatbot_msg_bottom_name">
              <span>{replyDate}</span>
              <span dangerouslySetInnerHTML={{ __html: tick }}></span>
            </div>
          </div>
          {/* <div className="chatbot_chat_user_icon">
            <span dangerouslySetInnerHTML={{ __html: chatbotColorIcon }}></span>
            {isAuthorize ? (
              <Image
                src={me?.profile?.avatar?.thumbnail ?? avatarPlaceholder}
                alt=""
                width={48}
                height={48}
              />
            ) : (
              <Image src={'/user.svg'} alt="" width={48} height={48} />
            )}
          </div> */}
        </div>
      </div>
    );
  };

  const UserAnswer = ({ text, time, faqs }: { text: string; time: string; faqs?: FAQ[] }) => {
    const type = 'Bot';
    const replyDate = formatDate(type, time);

    const displayText = formatMessageContent(text);

    return (
      <div className="chatbot_chat_row bot">
        <div className="chatbot_chat_element_wrap">
          <div className="chatbot_msg_top_name">Bot</div>
          <div className="chatbot_msg_box">
            <span dangerouslySetInnerHTML={{ __html: displayText }}></span>

            {/* Render FAQ list if present */}
            {faqs && faqs.length > 0 && (
              <ul className="faq-list">
                {faqs.map((faq, index) => (
                  <li
                    key={faq.id || index}
                    className="faq-item cursor-pointer"
                    onClick={!loading ? () => handleFaqClick(faq.faq_title) : undefined}
                    >
                    <strong>{faq.faq_title}</strong>
                  </li>
                ))}
              </ul>
            )}

            <span
              className="chat_arrow"
              dangerouslySetInnerHTML={{ __html: chatBoxArrow }}
            ></span>
            <div className="chatbot_msg_bottom_name">
              <span>{replyDate}</span>
            </div>
          </div>
          <div className="chatbot_chat_user_icon">
            <span dangerouslySetInnerHTML={{ __html: chatbotColorIcon }}></span>
          </div>
        </div>
      </div>
    );
  };

  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [Colors, setColors] = useState<any>([]);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const lastMessageRef = useRef<HTMLDivElement>(null);

  const ChatbotOpenEvent = () => {
    setIsChatbotOpen((prev: any) => !prev);
  };

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem("chatMessages", JSON.stringify(messages));
    }
  }, [messages]);

  useEffect(() => {
    if (prompt == true) {
      sendMessage();
    }
    setPrompt(false);
  }, [prompt]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
    lastMessageRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const fetchwhatsappSettings = () => {
      axios
        .get(
          `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/whatsapp_api_setting?language_code=${initialLanguage}`,
        )
        .then((response) => {
          setWhatsappSetting(response?.data);
        })
        .catch((error) => {
          console.error('Error while fetch whatsapp settting:', error);
        });
    };
    fetchwhatsappSettings();
  }, []);

  useEffect(() => {
    const fetchInitialMessage = async () => {

      try {
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/chatbot/default/message`,
          { language: initialLanguage }
        );

        const newMessages = [{
          id: time,
          sender: 'Bot',
          text: response?.data?.default_message || "Hello! How can I help you today edit?",
        }];

        setMessages(newMessages);
        localStorage.setItem("chatMessages", JSON.stringify(newMessages));
      } catch (error) {
        console.error('Error fetching initial message:', error);

        const fallbackMessages = [{
          id: time,
          sender: 'Bot',
          text: "Hello! How can I help you today error?",
        }];

        setMessages(fallbackMessages);
        localStorage.setItem("chatMessages", JSON.stringify(fallbackMessages));
      }
    };

    if (!localStorage.getItem("chat_id")) {
      setChatId(crypto.randomUUID())
      localStorage.setItem("chat_id", crypto.randomUUID());
    }

    const savedMessages = JSON.parse(localStorage.getItem("chatMessages") || "[]");

    if (savedMessages.length <= 1) {
      fetchInitialMessage();
    } else {
      setMessages(savedMessages);
    }
  }, []);

  useEffect(() => {
    const fetchInitialMessage = async () => {

      try {
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/chatbot/default/setting`,
          { language: initialLanguage }
        );
        setColors(response?.data);
        setFaqBtnText(response?.data?.faq_btn_text || 'FAQs')
        setRecomendations([
          {
            text: response?.data?.pricing_btn_text || '💰 Pricing',
            value: 'pricing',
          },
          {
            text: response?.data?.faq_btn_text || '🙋‍♂️ FAQs',
            value: 'faq',
          },
        ]);
        setWhatsappBtnText(response?.data?.whatsapp_btn_text || 'Whatsapp')
        setPricingBtnText(response?.data?.pricing_btn_text || 'Pricing')

      } catch (error) {
        console.error('Error fetching initial message:', error);

      }
    };
    fetchInitialMessage()
  }, [initialLanguage]);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === "chatMessages") {
        const updatedMessages = JSON.parse(event.newValue || "[]");
        setMessages(updatedMessages); 
      }

      if (event.key === "chat_id") {
        setChatId(event.newValue || "");
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  useEffect(() => {
    setRecomendations([
      {
        text: relativeButtonTextJSON[initialLanguage as keyof typeof relativeButtonTextJSON]?.pricing || '💰 Pricing',
        value: 'pricing',
      },
      {
        text: relativeButtonTextJSON[initialLanguage as keyof typeof relativeButtonTextJSON]?.faq || '🙋‍♂️ FAQs',
        value: 'faq',
      },
    ]);
  }, [initialLanguage]);

  const handleRecommendationClick = async (recommendation: string) => {
    if (recommendation === 'pricing') {
      setInput(relativeTextJson[initialLanguage as keyof typeof relativeTextJson]?.pricing || "Show me the pricing details.");
      setPrompt(true);
    } else if (recommendation === 'faq') {
      try {
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/chatbot/get/faq`,
          {
            language: initialLanguage || 'en',
          }
        );
  
        const questions: FAQ[] = response?.data?.faqs || []; // Ensure `questions` is typed as `FAQ[]`
  
        // Add the FAQ list as a "Bot" message
        const faqMessage: Message = {
          id: Date.now() + Math.random(),
          sender: 'Bot',
          text: relativeTextJson[initialLanguage as keyof typeof relativeTextJson]?.faq || "Here are some frequently asked questions:",
          faqs: questions, // Attach the FAQ list to the message
        };
  
        setMessages((prev) => [...prev, faqMessage]);
      } catch (error) {
        console.error('Error fetching FAQs:', error);
      }
    }
  };

  const handleFaqClick = (question: string) => {
    setInput(question); // Set the selected question as input
    setPrompt(true); // Trigger the next API call
  };

  const baseUrl = whatsappSetting && whatsappSetting?.site_base_url?.split('?')[0];

  const handleCreateSummary = async () => {
    if (messages.length < 2) {
      const encodedSummary = encodeURIComponent(whatsappSetting?.greeting_message || '');
      const finalWhatsAppUrl = `${baseUrl}?text=${encodedSummary}`;
      window.open(finalWhatsAppUrl, '_blank')
      // whatsappSetting
    }
    try {
      setLoadingSummary(true)
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_REST_API_ENDPOINT}/chatbot/create/summary`,
        {
          session_id: chatId,
          language: initialLanguage
        })
        setLoadingSummary(false)
      setSummaryText(res?.data?.summary)
      const encodedSummary = encodeURIComponent(res?.data?.summary);
      const finalWhatsAppUrl = `${baseUrl}?text=${encodedSummary}`;
      window.open(finalWhatsAppUrl, '_blank')
    } catch (error:any) {
      setLoadingSummary(false)

        const encodedSummary = encodeURIComponent(whatsappSetting?.greeting_message || '');
        const finalWhatsAppUrl = `${baseUrl}?text=${encodedSummary}`;
        window.open(finalWhatsAppUrl, '_blank')
      
    }
  }
if (loadingSummary) {
    return <Spinner showText={true} text={t('text-loading')} />;
  }
  return (
    <div className="chatbot_full_wrap">
      <div className={`chatbot_full_window ${isChatbotOpen && 'expanded'}`}>
        {/* header start */}
        <div className="chatbot_hdr" style={{backgroundColor:Colors?.header_background_color,color:Colors?.header_text_color}}>
          <div className="chatbot_hdr_icn_wrap">
            <div
              className="chatbot_hdr_icn"
              dangerouslySetInnerHTML={{ __html: chatbotColorIcon }}
            ></div>
            <span className="chatbot_hdr_icntext" style={{color:Colors?.header_text_color}}>Babasim Bot</span>
          </div>
          <div className="chatbot_hdr_rgt_col">
            <div className="chatbot_icon_btn_wrap">
              <button
                className="chatbot_icon_btn threedot_btn"
                dangerouslySetInnerHTML={{ __html: threeDotIcon }}
              ></button>
              <ul className="chatbot_icon_submenu_ul">
                <li>
                  <button
                    onClick={() => handleCreateSummary()}
                    // href={finalWhatsAppUrl}
                    // target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 whatsapp_btn"
                  >
                    <span
                      dangerouslySetInnerHTML={{ __html: whatsappIcon }}
                    ></span>
                    <p style={{ backgroundColor: "#fff", color: "#000" }}>
                    {whatsappBtnText || "Continue on WhatsApp"}

                    </p>
                  </button>
                </li>
              </ul>
            </div>
            <button
              className="chatbot_icon_btn chatbot_cls_btn"
              dangerouslySetInnerHTML={{ __html: chatbotCloseIcon }}
              onClick={ChatbotOpenEvent}
            ></button>
          </div>
        </div>
        {/* header ended */}

        {/* body section start */}
        <div className="chatbot_body">
          <div className="chatbot_body_inner" ref={scrollRef}>
            <div className="chatbot_session_date">{startDate}</div>

            {messages.map((msg, index) => (
              msg.sender === 'Bot' ? (
                <UserAnswer
                  text={msg.text}
                  time={msg.id.toString()}
                  faqs={msg.faqs} // Pass the FAQ list if present
                  key={msg.id || index}
                />
              ) : (
                <UserQuestion
                  text={msg.text}
                  time={msg.id.toString()}
                  key={msg.id || index}
                />
              )
            ))}

            {/* loading message */}
            {loading == true ? (
              <div className="chatbot_chat_row bot">
                <div className="chatbot_chat_element_wrap">
                  <div className="chatbot_msg_top_name">Bot</div>
                  <div className="chatbot_msg_box">
                    <div className="chatloader"></div>
                    <span
                      className="chat_arrow"
                      dangerouslySetInnerHTML={{ __html: chatBoxArrow }}
                    ></span>
                    <div className="chatbot_msg_bottom_name"></div>
                  </div>
                  <div className="chatbot_chat_user_icon">
                    <span
                      dangerouslySetInnerHTML={{ __html: chatbotColorIcon }}
                    ></span>
                  </div>
                </div>
              </div>
            ) : null}
            {/* loading message */}

            <div ref={lastMessageRef} />
          </div>
        </div>
        {/* body section ended */}

        {/* footer start */}
        <div className="chatbot_footer">
          <div className="chatbot_quick_btn_wrap">
            {recomendations.map((item, i) => (
              <button
                key={i}
                disabled={loading}
                className="chatbot_quick_btn cursor-pointer"
               ref={btn => {
    if (btn) {
      btn.style.setProperty('background-color', Colors?.button_background_color || '', 'important');
      btn.style.setProperty('color', Colors?.button_text_color || '', 'important');
    }
  }}
                onClick={(e) => {
                  e.preventDefault();
                  handleRecommendationClick(item.value);
                }}
              >
                {item.text}
              </button>
            ))}
          </div>
          <div className="chatbot_textarea_row">
            <textarea
             id="chatbot-message-textarea"              
             name="chatbot-message-textarea"       
              ref={textareaRef}
              // value={message}
              // onChange={(e) => setMessage(e.target.value)}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              rows={1}
              placeholder={t('chat-placeholder')}
              className="chatbot_textarea"
            />
            <button
              disabled={loading}
              className="chatbot_send_msg_btn"
              onClick={sendMessage}
              dangerouslySetInnerHTML={{ __html: sendIcon }}
            ></button>
          </div>
        </div>
        {/* footer ended */}
      </div>

      <button
        className={`chatbot_button ${isChatbotOpen && 'opened'}`}
        onClick={ChatbotOpenEvent}
      >
        {!isChatbotOpen && (
          <span dangerouslySetInnerHTML={{ __html: chatbotIcon }}></span>
        )}
        {isChatbotOpen && (
          <span dangerouslySetInnerHTML={{ __html: chatbotArrow }}></span>
        )}
      </button>
    </div>
  );
}
