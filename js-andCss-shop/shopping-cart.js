// جلب السلة من التخزين المحلي أو إنشاء مصفوفة جديدة إذا لم توجد
let productsInCart = JSON.parse(localStorage.getItem('shoppingCart'));
if (!productsInCart) {
    productsInCart = [];
}

const parentElement = document.querySelector('#buyItems');
const cartSumPrice = document.querySelector('#sum-prices');
const products = document.querySelectorAll('.product-under');

// دالة لحساب مجموع الأسعار داخل السلة
const countTheSumPrice = function () {
    let sum = 0;
    productsInCart.forEach(item => {
        sum += Number(item.price); // تأكد من التحويل لرقم
    });
    return sum.toFixed(2); // تنسيق الناتج لأرقام عشرية
}

// تحديث واجهة السلة و localStorage
const updateShoppingCartHTML = function () {
    localStorage.setItem('shoppingCart', JSON.stringify(productsInCart));
    if (productsInCart.length > 0) {
        let result = productsInCart.map(product => {
            return `
                <li class="buyItem">
                    <img src="${product.image}" alt="${product.name}">
                    <div>
                        <h5>${product.name}</h5>
                        <strong>${product.price.toFixed(2)}</strong> <strong data-i18n="oprice"></strong>
                        <div>
                            <button class="button-minus" data-id="${product.id}">-</button>
                            <span class="countOfProduct">${product.count}</span>
                            <button class="button-plus" data-id="${product.id}">+</button>
                        </div>
                    </div>
                </li>`;
        });
        parentElement.innerHTML = result.join('');
        const checkoutElement = document.querySelector('.checkout');
        if (checkoutElement) {
            checkoutElement.classList.remove('hidden');
        }
        cartSumPrice.innerHTML = countTheSumPrice();
    } else {
        const checkoutElement = document.querySelector('.checkout');
        if (checkoutElement) {
            checkoutElement.classList.add('hidden');
        }
        parentElement.innerHTML = '<h4 class="empty">Your shopping cart is empty</h4>';
        cartSumPrice.innerHTML = '';
    }
}

// تحديث منتجات السلة أو إضافة منتج جديد
function updateProductsInCart(product) {
    for (let i = 0; i < productsInCart.length; i++) {
        if (productsInCart[i].id == product.id) {
            productsInCart[i].count += 1;
            productsInCart[i].price = productsInCart[i].basePrice * productsInCart[i].count;
            return;
        }
    }
    productsInCart.push(product);
}

// إضافة منتجات إلى السلة عند الضغط على زر "إضافة إلى السلة"
products.forEach(item => {
    item.addEventListener('click', (e) => {
        if (e.target.classList.contains('addToCart')) {
            const productID = e.target.dataset.productId;
            const productName = item.querySelector('.productName').textContent.trim();

            // تنظيف وتحويل السعر إلى رقم عشري
            const productPriceText = item.querySelector('.priceValue').textContent;
            const productPrice = parseFloat(productPriceText.replace(/[^0-9.-]+/g, ""));

            const productImage = item.querySelector('img').src;

            let product = {
                name: productName,
                image: productImage,
                id: productID,
                count: 1,
                price: productPrice,
                basePrice: productPrice,
            }
            updateProductsInCart(product);
            updateShoppingCartHTML();
        }
    });
});

// التعامل مع أزرار + و -
parentElement.addEventListener('click', (e) => {
    const isPlusButton = e.target.classList.contains('button-plus');
    const isMinusButton = e.target.classList.contains('button-minus');

    if (isPlusButton || isMinusButton) {
        for (let i = 0; i < productsInCart.length; i++) {
            if (productsInCart[i].id == e.target.dataset.id) {
                if (isPlusButton) {
                    productsInCart[i].count += 1;
                } else if (isMinusButton) {
                    productsInCart[i].count -= 1;
                }
                productsInCart[i].price = productsInCart[i].basePrice * productsInCart[i].count;

                if (productsInCart[i].count <= 0) {
                    productsInCart.splice(i, 1);
                    i--; // لتجنب تخطي عنصر بعد الحذف
                }
                break; // وجدنا المنتج وعدلناه، لا حاجة للاستمرار في الحلقة
            }
        }
        updateShoppingCartHTML();
    }
});

// تهيئة عرض السلة عند تحميل الصفحة
updateShoppingCartHTML();
