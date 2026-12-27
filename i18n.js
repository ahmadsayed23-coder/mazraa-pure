// الإنجليزي: طبقة عرض بس. البيانات اللي بتتبعت للسيرفر (المحافظة، المنتجات، الحالة) بتفضل عربي زي ما هي.
// بيترجم كل نص ظاهر في الصفحة من القاموس ده، ولو نص اتضاف بعدين (سلة، رسالة، طلب) بيترجمه أول ما يظهر.
// لو ضفت كلام عربي جديد في التطبيق، ضيف ترجمته هنا. اللي مش في القاموس بيفضل عربي.
(function(){
const EN={
// الهيدر والتنقل
'زبدة المزرعة بيور':'El Mazraa Pure Butter','زبدة بالضمان':'Guaranteed butter','تثبيت':'Install','الإشعارات':'Notifications','السلة':'Cart',
'لوجو المزرعة بيور':'El Mazraa Pure logo','المزرعة بيور':'El Mazraa Pure','الرئيسية':'Home','المنتجات':'Products','آراء':'Reviews','تواصل':'Contact',
// الرئيسية
'السعر على أد اليد':'Prices within reach','عرض تجربة السمنة':'Ghee trial offer','عرض تجربة الزبدة':'Butter trial offer','عرض السمنة الجاموسي':'Buffalo ghee offer','عروض المزرعة بيور':'El Mazraa Pure offers',
'الأقسام':'Categories','عرض الكل':'See all','الكل':'All','كل المنتجات':'All products','عروض الزبدة':'Butter offers','عروض السمنة':'Ghee offers','منتجات فردية':'Single products',
'لماذا تختار المزرعة بيور؟':'Why El Mazraa Pure?','طبيعي 100%':'100% natural','من حليب المزرعة مباشرة':'Straight from the farm’s milk','توصيل لـ14 محافظة':'Delivery to 14 governorates',
'شحن 50 ج.م فقط':'Shipping only EGP 50','دفع عند الاستلام':'Cash on delivery','بدون أي مخاطرة':'Zero risk','استبدال واسترجاع':'Exchange & refund',
'آراء العملاء':'Customer reviews','اطلب الآن — توصيل لحد بابك!':'Order now — delivered to your door!','اطلب مباشرة من التطبيق والدفع عند الاستلام':'Order in the app and pay on delivery',
// المنتجات
'منتجات المزرعة بيور':'El Mazraa Pure products','زبدة وسمنة بلدي طبيعية':'Natural country butter & ghee','ابحث عن منتج...':'Search products...','ترتيب المنتجات':'Sort products',
'الترتيب: الافتراضي':'Sort: default','السعر: الأقل أولاً':'Price: low to high','السعر: الأعلى أولاً':'Price: high to low','الخصم: الأكبر أولاً':'Biggest discount',
'+ سلة':'+ Cart','لا توجد نتائج':'No results',
'1ك زبدة جاموسي':'1kg buffalo butter','1ك زبدة بقري':'1kg cow butter','1ك جبنة موتزاريلا':'1kg mozzarella cheese','1ك سمنة بقري':'1kg cow ghee','1ك عسل':'1kg honey','1ك سمنة جاموسي':'1kg buffalo ghee',
'عرض التجربة 1ك بقري + 1ك جاموسي':'Trial offer: 1kg cow + 1kg buffalo butter','5ك زبدة جاموسي + نص عسل هدية':'5kg buffalo butter + ½kg free honey','5ك زبدة بقري + عسل هدية':'5kg cow butter + free honey',
'10ك زبدة جاموسي + كيلو عسل هدية':'10kg buffalo butter + 1kg free honey','10ك زبدة بقري + كيلو عسل هدية':'10kg cow butter + 1kg free honey','عرض التجربة 1ك سمنة جاموسي + 1ك بقري':'Trial offer: 1kg buffalo + 1kg cow ghee',
'5ك سمنة بقري + نص عسل هدية':'5kg cow ghee + ½kg free honey','5ك سمنة جاموسي + نص عسل هدية':'5kg buffalo ghee + ½kg free honey','10ك سمنة جاموسي + كيلو عسل هدية':'10kg buffalo ghee + 1kg free honey','10ك سمنة بقري + كيلو عسل هدية':'10kg cow ghee + 1kg free honey',
'1 كيلو زبدة جاموسي — طبيعية 100% من حليب الجاموس':'1kg buffalo butter — 100% natural, from buffalo milk','1 كيلو زبدة بقري — طبيعية 100% من حليب البقر':'1kg cow butter — 100% natural, from cow milk',
'جبنة موتزاريلا طازجة من حليب طبيعي عالي الجودة، مثالية للبيتزا والسلطات':'Fresh mozzarella from high-quality natural milk, perfect for pizza and salads',
'1 ك سمنة بقري — سمنة طبيعية 100%':'1kg cow ghee — 100% natural ghee','عسل طبيعي 100% من إنتاج المزرعة':'100% natural honey from our farm','1 ك سمنة جاموسي — سمنة طبيعية 100%':'1kg buffalo ghee — 100% natural ghee',
'1ك زبدة بقري + 1ك زبدة جاموسي — زبدة طبيعية 100%':'1kg cow butter + 1kg buffalo butter — 100% natural','5 كيلو زبدة جاموسي مع نص كيلو عسل هدية':'5kg buffalo butter with ½kg free honey',
'5 كيلو زبدة بلدي بقري مع نص كيلو عسل هدية':'5kg country cow butter with ½kg free honey','10 كيلو زبدة بلدي جاموسي + كيلو عسل هدية':'10kg country buffalo butter + 1kg free honey','10 كيلو زبدة بلدي بقري + كيلو عسل هدية':'10kg country cow butter + 1kg free honey',
'عرض التجربة: 1 ك سمنة جاموسي + 1 ك سمنة بقري':'Trial offer: 1kg buffalo ghee + 1kg cow ghee','5 كيلو سمنة بلدي بقري + نص كيلو عسل هدية':'5kg country cow ghee + ½kg free honey','5 كيلو سمنة جاموسي + نص كيلو عسل هدية':'5kg buffalo ghee + ½kg free honey',
'10 كيلو سمنة بلدي جاموسي + كيلو عسل هدية':'10kg country buffalo ghee + 1kg free honey','10 كيلو سمنة بلدي بقري + كيلو عسل هدية':'10kg country cow ghee + 1kg free honey',
// صفحة المنتج
'وصف المنتج':'Description','الكمية المطلوبة':'Quantity','الإجمالي:':'Total:','أضف للسلة':'Add to cart','اطلب الآن مباشرة':'Buy now','شارك المنتج أو انسخ الرابط':'Share or copy link','شحن 50 ج.م':'Shipping EGP 50',
// الآراء والتواصل
'بعض شهادات العملاء المميزة':'What our customers say','تواصل معنا':'Contact us','نحن هنا لخدمتك في أي وقت':'We’re here for you anytime','معلومات التواصل':'Contact info','هاتف':'Phone','هاتف 2':'Phone 2',
'صفحة فيسبوك':'Facebook page','العنوان':'Address','الشرقية — العاشر من رمضان':'Sharqia — 10th of Ramadan City','الموقع':'Website','اتصال مباشر':'Call us','فيسبوك':'Facebook',
'معلومات الشحن':'Shipping info','الدفع عند الاستلام':'Cash on delivery','رسوم الشحن:':'Shipping fee:','التوصيل من 1 إلى 7 أيام عمل':'Delivery in 1 to 7 working days',
'14 محافظة: القاهرة، الجيزة، الإسكندرية، الشرقية، الدقهلية، دمياط، كفر الشيخ، بورسعيد، الإسماعيلية، السويس، القليوبية، المنيا، أسيوط، بني سويف':'14 governorates: Cairo, Giza, Alexandria, Sharqia, Dakahlia, Damietta, Kafr El Sheikh, Port Said, Ismailia, Suez, Qalyubia, Minya, Assiut, Beni Suef',
'أرسل رسالة أو استفسار':'Send us a message','بلّغ عن مشكلة':'Report a problem','إرسال الرسالة':'Send message','اسمك *':'Your name *','رقم هاتفك *':'Your phone *','اكتب رسالتك أو استفسارك هنا... *':'Write your message here... *',
'الأسئلة الشائعة':'FAQ','الدفع، الشحن، الضمان، ومتابعة الطلب':'Payment, shipping, guarantee and order tracking','شروط الاستخدام':'Terms of use','سياسة الخصوصية':'Privacy policy',
// السلة والطلب
'سلة المشتريات':'Shopping cart','كود الخصم (اختياري)':'Discount code (optional)','كود الخصم':'Discount code','تطبيق':'Apply','الخصم':'Discount','🎟️ تم تطبيق الكوبون':'🎟️ Coupon applied','⚠️ الكوبون ده مش موجود':'⚠️ This coupon doesn’t exist','⚠️ الكوبون ده متوقف':'⚠️ This coupon is paused','⚠️ الكوبون ده انتهى':'⚠️ This coupon has expired','⚠️ استخدمت الكوبون ده قبل كده':'⚠️ You already used this coupon','⚠️ الكوبون مش شغال دلوقتي':'⚠️ This coupon isn’t working right now','⚠️ لم نتمكن من التحقق من الكوبون. حاول مرة أخرى.':'⚠️ Couldn’t check the coupon. Please try again.','⏳ حاول تاني كمان شوية':'⏳ Please try again shortly','طلباتي (':'My orders (','عدد المنتجات':'Items','الشحن':'Shipping','الإجمالي':'Total','إتمام الطلب الآن':'Checkout now','السلة فارغة!':'Your cart is empty!',
'لم تضف أي منتجات بعد':'You haven’t added anything yet','تصفح المنتجات':'Browse products','إتمام الطلب':'Checkout','الاسم الكامل *':'Full name *','رقم الموبايل *':'Mobile number *','اختر المحافظة *':'Choose governorate *',
'القاهرة':'Cairo','الجيزة':'Giza','الإسكندرية':'Alexandria','الشرقية':'Sharqia','الدقهلية':'Dakahlia','دمياط':'Damietta','كفر الشيخ':'Kafr El Sheikh','بورسعيد':'Port Said','الإسماعيلية':'Ismailia','السويس':'Suez','القليوبية':'Qalyubia','المنيا':'Minya','أسيوط':'Assiut','بني سويف':'Beni Suef',
'العنوان بالتفصيل (الشارع، رقم العمارة، الدور) *':'Full address (street, building, floor) *','ملاحظات إضافية (اختياري)...':'Extra notes (optional)...','طريقة الدفع':'Payment method','الإجمالي المطلوب':'Amount due',
'تأكيد وإرسال الطلب':'Confirm & send order','جاري إرسال الطلب...':'Sending your order...','بإرسال الطلب أنت موافق على':'By ordering you agree to the','و':'and',
'طلباتي السابقة':'My past orders','لا توجد طلبات سابقة حتى الآن':'No past orders yet','تم تأكيد طلبك بنجاح!':'Your order was placed!','رقم الطلب:':'Order number:',
'سيتواصل معك فريق المزرعة بيور قريباً لتأكيد التوصيل':'Our team will call you soon to confirm delivery','تم استلام الطلب':'Order received','مسح بياناتي وسجل الطلبات من هذا الجهاز':'Clear my data and orders from this device',
// التثبيت والإشعارات وأول استخدام
'تثبيت التطبيق على الآيفون':'Install the app on iPhone','ثبّت "زبدة المزرعة بيور" على شاشة الآيفون في ثانيتين:':'Add "El Mazraa Pure" to your iPhone home screen in seconds:',
'1️⃣ افتح الرابط في متصفح':'1️⃣ Open the link in','2️⃣ اضغط على زر المشاركة':'2️⃣ Tap the Share button','في أسفل الشاشة':'at the bottom of the screen','3️⃣ اختر':'3️⃣ Choose','"إضافة إلى الشاشة الرئيسية"':'"Add to Home Screen"','حسناً، فهمت':'OK, got it',
'الإشعارات والعروض':'Notifications & offers','تفعيل إشعارات الهاتف':'Turn on phone notifications','إيقاف الإشعارات':'Turn off notifications','تشغيل الإشعارات تاني':'Turn notifications back on','اليوم':'Today',
'عرض التجربة (-18%)':'Trial offer (-18%)','1ك زبدة بقري + 1ك زبدة جاموسي بـ 330 ج.م فقط بدلاً من 400 ج.م!':'1kg cow + 1kg buffalo butter for only EGP 330 instead of EGP 400!',
'هدية العسل الطبيعي':'Free natural honey','اطلب عرض الـ 5 كيلو أو الـ 10 كيلو زبدة أو سمنة واحصل على عسل طبيعي هدية!':'Order the 5kg or 10kg butter or ghee offer and get natural honey free!',
'أهلاً بك في زبدة المزرعة بيور':'Welcome to El Mazraa Pure','ستصلك إشعارات العروض الحصرية وحالة طلباتك على هاتفك.':'You’ll get exclusive offers and order updates on your phone.',
'أهلاً بيك في المزرعة بيور':'Welcome to El Mazraa Pure','زبدة وسمنة بلدي طبيعية 100% من المزرعة لحد بابك.':'100% natural country butter and ghee, from the farm to your door.',
'اطلب في 3 خطوات':'Order in 3 steps','اختار المنتج ← حطه في السلة ← اكتب اسمك وعنوانك. والدفع عند الاستلام، والشحن 50 ج.م.':'Pick a product → add it to the cart → enter your name and address. Pay on delivery; shipping is EGP 50.',
'تابع طلبك وعروضك':'Track orders & offers','فعّل الإشعارات من زر الجرس فوق عشان يوصلك تأكيد الطلب والعروض الجديدة. وتقدر تثبّت التطبيق على موبايلك.':'Turn on notifications with the bell at the top to get order updates and new offers. You can also install the app on your phone.',
'التالي ←':'Next →','يلا نبدأ 🧈':'Let’s start 🧈','تخطي':'Skip',
// رسائل سريعة
'رجّعناها زي ما كانت':'Restored','تم الإرسال عدة مرات من نفس الرقم. حاول بعد دقائق.':'Too many sends from this number. Try again in a few minutes.',
'يرجى الانتظار بضع ثوانٍ قبل إرسال رسالة أخرى':'Please wait a few seconds before sending again','يرجى الانتظار بضع ثوانٍ قبل إرسال طلب آخر':'Please wait a few seconds before ordering again',
'أدخل الاسم ورقم الهاتف والرسالة':'Enter your name, phone and message','أدخل رقم موبايل مصري صحيح (11 رقم يبدأ بـ 01)':'Enter a valid Egyptian mobile (11 digits starting with 01)','السلة فارغة':'Your cart is empty',
'المتصفح لا يدعم إشعارات النظام، يمكنك متابعة الإشعارات هنا':'This browser doesn’t support notifications; check them here','لم نتمكن من التحقق. حاول مرة أخرى.':'We couldn’t verify you. Please try again.',
'لم يتأكد الإرسال. راجع بياناتك وحاول مرة أخرى.':'Not sent. Check your details and try again.','من فضلك أكمل البيانات المطلوبة':'Please fill in the required fields','يرجى السماح بالإشعارات من إعدادات المتصفح':'Please allow notifications in your browser settings',
'اتنسخ الرابط، ابعته لأي حد':'Link copied — send it to anyone','تم استلام رسالتك بنجاح! سنتواصل معك قريباً':'Message received! We’ll get back to you soon','تم تفعيل الإشعارات بنجاح!':'Notifications turned on!',
'تمت الإضافة للسلة':'Added to cart','جاري تثبيت تطبيق المزرعة بيور!':'Installing the El Mazraa Pure app!','اكتب اللي حصل وابعت':'Describe what happened and send','اتشال من السلة':'Removed from cart',
'اتمسحت بياناتك من الجهاز':'Your data was cleared from this device','تم الحذف':'Removed','تراجع':'Undo','وقفنا الإشعارات، تقدر ترجعها من هنا':'Notifications off — you can turn them back on here','الإشعارات اشتغلت تاني':'Notifications are back on',
'جاري الإرسال...':'Sending...',
'المظهر':'Appearance','داكن — اضغط للفاتح':'Dark — tap for light','فاتح — اضغط للداكن':'Light — tap for dark',
};
// نصوص فيها أرقام أو أسماء
const RULES=[
  [/^(\d+(?:\.\d+)?) ج\.م$/,(m,n)=>'EGP '+n],
  [/^(\d+) منتج(?:ات)?$/,(m,n)=>n+(n==='1'?' item':' items')],
  [/^أُضيف: (.+)$/,(m,x)=>'Added: '+tr(x)],
  [/^الإجمالي: (\d+) ج\.م \(الدفع عند الاستلام\)$/,(m,n)=>'Total: EGP '+n+' (cash on delivery)'],
  [/^تم تأكيد طلبك #(.+)$/,(m,x)=>'Order confirmed #'+x],
  [/^الإجمالي: (\d+) ج\.م — سيتواصل معك فريق المزرعة بيور قريباً\.$/,(m,n)=>'Total: EGP '+n+' — our team will call you soon.'],
  [/^اتغيرت|^⚠️ مشكلة في التطبيق/,m=>m], // اللي بيكتبه المستخدم ما يتترجمش
];
const AR=/[\u0600-\u06FF]/;
function tr(t){
  const s=t.trim();if(!AR.test(s))return t;
  let out=EN[s];
  if(out===undefined){const pre=(s.match(/^[^\p{L}\p{N}"]+/u)||[''])[0],rest=s.slice(pre.length);
    if(EN[rest]!==undefined)out=pre+EN[rest];
    else for(const [re,f] of RULES){const m=rest.match(re);if(m){out=pre+f(...m);break;}}}
  return out===undefined?t:t.replace(s,out);
}
const ATTRS=['placeholder','aria-label','title','alt'];
const SKIP='SCRIPT,STYLE,TEXTAREA,INPUT,.review-text,.review-name,.review-avatar';
function walk(root){
  if(root.nodeType===3){if(!root.parentElement?.closest(SKIP)){const v=tr(root.nodeValue);if(v!==root.nodeValue)root.nodeValue=v;}return;}
  if(root.nodeType!==1)return;
  for(const a of ATTRS){const v=root.getAttribute(a);if(v&&AR.test(v))root.setAttribute(a,tr(v));} // حتى خانات الكتابة: الـ placeholder يتترجم، اللي اتكتب لأ
  if(root.closest(SKIP))return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n;
  while(n=w.nextNode()){if(n.nodeType===1){for(const a of ATTRS){const v=n.getAttribute(a);if(v&&AR.test(v))n.setAttribute(a,tr(v));}}
    else if(!n.parentElement.closest(SKIP)){const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v;}}
}
window.appLang=localStorage.getItem('mazraa_lang')==='en'?'en':'ar';
window.trEN=tr;
window.setLang=l=>{localStorage.setItem('mazraa_lang',l);location.reload();};
if(appLang==='en'){
  document.documentElement.lang='en';document.documentElement.dir='ltr';document.title='El Mazraa Pure Butter';
  walk(document.body);
  new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')walk(m.target);else m.addedNodes.forEach(walk);}})
    .observe(document.body,{childList:true,subtree:true,characterData:true});
}
})();
