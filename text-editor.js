(function(){
  function n(t,o,c){var e=document.createElement(t);if(o&&o.className)e.className=o.className;if(o&&o.attrs)for(var k in o.attrs)e.setAttribute(k,o.attrs[k]);if(o&&o.html)e.innerHTML=o.html;if(c)c.forEach(function(r){e.appendChild(r)});return e}
  function b(l,c,v,t){var e=n("button",{className:"text-editor__toolbar-button",attrs:{type:"button","data-command":c,"data-value":v||"",title:t||l}});e.textContent=l;return e}
  function s(items,t){var e=n("select",{className:"text-editor__toolbar-select",attrs:{title:t||""}});items.forEach(function(i){var o=n("option",{attrs:{value:i[0]}});o.textContent=i[1];e.appendChild(o)});return e}
  function x(cmd,val){document.execCommand(cmd,false,val)}
  function qs(cmd){try{return document.queryCommandState(cmd)}catch(e){return false}}
  function qv(cmd){try{return document.queryCommandValue(cmd)}catch(e){return""}}
  function rectForRange(){var s=window.getSelection();if(!s.rangeCount)return null;var r=s.getRangeAt(0);var cr=r.getBoundingClientRect();if(!cr||cr.width===0&&cr.height===0){var span=document.createElement("span");span.appendChild(document.createTextNode("\u200b"));r.insertNode(span);cr=span.getBoundingClientRect();span.parentNode.removeChild(span);r.collapse(false)}return cr}
  function atStartOfLine(el){var s=window.getSelection();if(!s.rangeCount)return false;var r=s.getRangeAt(0).cloneRange();r.setStart(el,0);var text=r.toString();return /^\s*(?:$|\/)$/.test(text.slice(-1))}
  function sanitize(html){var w=document.createElement("div");w.innerHTML=html;var allowed=["A","B","I","U","STRONG","EM","P","H1","H2","H3","UL","OL","LI","BLOCKQUOTE","PRE","BR","IMG","HR","SPAN","CODE"];(function walk(node){Array.from(node.children).forEach(function(ch){if(allowed.indexOf(ch.tagName)===-1){var p=ch.parentNode;while(ch.firstChild)p.insertBefore(ch.firstChild,ch);p.removeChild(ch);return}walk(ch)})})(w);return w.innerHTML}
  function Editor(selector,options){var c=typeof selector==="string"?document.querySelector(selector):selector;if(!c)throw new Error("Контейнер не найден");this.settings=Object.assign({placeholder:"Начните ввод...", autosave:true, autosaveKey:("text-editor-"+(c.id||Math.random().toString(36).slice(2)))},options||{});this.root=n("div",{className:"text-editor"});this.toolbar=n("div",{className:"text-editor__toolbar"});this.content=n("div",{className:"text-editor__content",attrs:{contenteditable:"true","data-placeholder":this.settings.placeholder}});this.bubble=n("div",{className:"text-editor__bubble"});this.menu=n("div",{className:"text-editor__menu"});this.status=n("div",{className:"text-editor__status",html:'<span class="text-editor__status-left"></span><span class="text-editor__status-right"></span>'});
    var format=s([["","Текст"],["H1","Заголовок 1"],["H2","Заголовок 2"],["H3","Заголовок 3"],["BLOCKQUOTE","Цитата"],["PRE","Код"]],"Формат");
    var btnBold=b("Ж","bold",null,"Жирный");
    var btnItalic=b("К","italic",null,"Курсив");
    var btnUnderline=b("П","underline",null,"Подчёркивание");
    var btnLink=b("🔗","createLink",null,"Ссылка"); 
    var btnImg=b("🖼","insertImage",null,"Изображение");
    var btnUL=b("•","insertUnorderedList",null,"Маркированный список");
    var btnOL=b("1","insertOrderedList",null,"Нумерованный список");
    var btnLeft=b("⟵","justifyLeft",null,"Выровнять влево");
    var btnCenter=b("⟷","justifyCenter",null,"По центру");
    var btnRight=b("⟶","justifyRight",null,"Выровнять вправо");
    var btnCode=b("</>","formatBlock","PRE","Код");
    var btnQuote=b("❝","formatBlock","BLOCKQUOTE","Цитата");
    var btnHr=b("—","insertHorizontalRule",null,"Разделитель");
    var btnUndo=b("↺","undo",null,"Отменить");
    var btnRedo=b("↻","redo",null,"Повторить");
    var g1=n("div",{className:"text-editor__toolbar-group"},[format,btnBold,btnItalic,btnUnderline]);
    var g2=n("div",{className:"text-editor__toolbar-group"},[btnUL,btnOL,btnLeft,btnCenter,btnRight]);
    var g3=n("div",{className:"text-editor__toolbar-group"},[btnQuote,btnCode,btnHr]);
    var g4=n("div",{className:"text-editor__toolbar-group"},[btnLink,btnImg]);
    var g5=n("div",{className:"text-editor__toolbar-group"},[btnUndo,btnRedo]);
    this.toolbar.append(g1,g2,g3,g4,g5);
    var bubbleBold=b("Ж","bold",null,"Жирный");
    var bubbleItalic=b("К","italic",null,"Курсив");
    var bubbleLink=b("🔗","createLink",null,"Ссылка");
    this.bubble.append(bubbleBold,bubbleItalic,bubbleLink);
    c.innerHTML="";this.root.append(this.toolbar,this.content,this.bubble,this.menu,this.status);c.appendChild(this.root);
    var self=this;
    this.toolbar.addEventListener("click",function(e){var t=e.target.closest(".text-editor__toolbar-button");if(!t)return;var cmd=t.getAttribute("data-command");var val=t.getAttribute("data-value");if(cmd==="createLink"){var url=prompt("Введите ссылку","https://");if(url)x("createLink",url)}else if(cmd==="insertImage"){var src=prompt("URL изображения","https://");if(src)x("insertImage",src)}else if(cmd==="formatBlock"){x("formatBlock",val||"P")}else x(cmd,val||null);self.refresh();self.content.focus()});
    format.addEventListener("change",function(){var v=this.value;x("formatBlock",v||"P");self.content.focus();self.refresh()});
    this.bubble.addEventListener("click",function(e){var t=e.target.closest(".text-editor__toolbar-button");if(!t)return;var cmd=t.getAttribute("data-command");if(cmd==="createLink"){var url=prompt("Введите ссылку","https://");if(url)x("createLink",url)}else x(cmd,null); self.refresh(); self.content.focus(); self.hideBubble()});
    this.content.addEventListener("dragover",function(e){e.preventDefault()});
    this.content.addEventListener("drop",function(e){e.preventDefault();var f=e.dataTransfer.files;if(!f||!f.length)return;Array.from(f).forEach(function(file){if(!file.type.startsWith("image/"))return;var reader=new FileReader();reader.onload=function(){document.execCommand("insertImage",false,reader.result)};reader.readAsDataURL(file)})});
    this.content.addEventListener("paste",function(e){var items=(e.clipboardData||window.clipboardData).items;if(!items)return;for(var i=0;i<items.length;i++){var it=items[i];if(it.type&&it.type.indexOf("image")===0){var file=it.getAsFile();var reader=new FileReader();reader.onload=function(){document.execCommand("insertImage",false,reader.result)};reader.readAsDataURL(file);e.preventDefault();break}}});
    this.content.addEventListener("keyup",function(e){self.refresh();self.updateStatus();if(e.key==="/"&&atStartOfLine(self.content))self.showMenu();if(e.key==="Escape"){self.hideMenu();self.hideBubble()}});
    this.content.addEventListener("mouseup",function(){self.refresh();self.maybeShowBubble()});
    document.addEventListener("selectionchange",function(){if(document.activeElement===self.content){self.refresh();self.maybeShowBubble()}});
    document.addEventListener("keydown",function(e){if(self.menu.style.display==="block"){if(e.key==="ArrowDown"||e.key==="Tab"){e.preventDefault();self.moveMenu(1)}else if(e.key==="ArrowUp"){e.preventDefault();self.moveMenu(-1)}else if(e.key==="Enter"){e.preventDefault();self.pickMenu()}else if(e.key==="Escape"){self.hideMenu()}}});
    if(this.settings.autosave){var saved=localStorage.getItem(this.settings.autosaveKey);if(saved)this.content.innerHTML=sanitize(saved);setInterval(function(){localStorage.setItem(self.settings.autosaveKey,self.getHTML())},1500)}
    this.updateStatus();this.refresh()
  }
  Editor.prototype.refresh=function(){var buttons=this.root.querySelectorAll(".text-editor__toolbar-button");buttons.forEach(function(btn){var cmd=btn.getAttribute("data-command");if(["bold","italic","underline"].indexOf(cmd)>-1){btn.classList.toggle("text-editor__toolbar-button--active",qs(cmd))}});var sel=this.root.querySelector(".text-editor__toolbar-select");var block=(qv("formatBlock")||"").toString().replace(/["<>]/g,"").toUpperCase();sel.value=["H1","H2","H3","BLOCKQUOTE","PRE"].indexOf(block)>-1?block:""};
  Editor.prototype.getHTML=function(){return this.content.innerHTML};
  Editor.prototype.setHTML=function(html){this.content.innerHTML=sanitize(html||"")};
  Editor.prototype.focus=function(){this.content.focus()};
  Editor.prototype.updateStatus=function(){var text=this.content.innerText||"";var words=(text.trim().match(/\S+/g)||[]).length;var chars=text.replace(/\s+/g,"").length;this.status.querySelector(".text-editor__status-left").textContent="Слова: "+words;this.status.querySelector(".text-editor__status-right").textContent="Символы: "+chars};
  Editor.prototype.maybeShowBubble=function(){var s=window.getSelection();if(!s.rangeCount||s.isCollapsed){this.hideBubble();return}var r=rectForRange();if(!r){this.hideBubble();return}var top=window.scrollY+r.top-56;var left=window.scrollX+r.left+r.width/2;this.bubble.style.display="inline-flex";this.bubble.style.top=top+"px";this.bubble.style.left=(left-this.bubble.offsetWidth/2)+"px"};
  Editor.prototype.hideBubble=function(){this.bubble.style.display="none"};
  Editor.prototype.showMenu=function(){var r=rectForRange();if(!r)return;this.menu.innerHTML="";var items=[{t:"Заголовок 1",h:"Создать h1",c:"formatBlock",v:"H1"},{t:"Заголовок 2",h:"Создать h2",c:"formatBlock",v:"H2"},{t:"Заголовок 3",h:"Создать h3",c:"formatBlock",v:"H3"},{t:"Цитата",h:"Блок цитаты",c:"formatBlock",v:"BLOCKQUOTE"},{t:"Код",h:"Моноширинный блок",c:"formatBlock",v:"PRE"},{t:"Список",h:"Маркированный",c:"insertUnorderedList"},{t:"Нумерация",h:"Нумерованный",c:"insertOrderedList"},{t:"Разделитель",h:"Горизонтальная линия",c:"insertHorizontalRule"}];items.forEach(function(it,i){var row=n("div",{className:"text-editor__menu-item",attrs:{"data-command":it.c,"data-value":it.v||"",tabindex:"-1"}},[n("div",{className:"text-editor__menu-item-icon",html:"•"}),n("div",{className:"text-editor__menu-item-text",html:'<div class="text-editor__menu-item-title">'+it.t+'</div><div class="text-editor__menu-item-hint">'+it.h+"</div>"} )]);if(i===0)row.classList.add("text-editor__menu-item--active");this.menu.appendChild(row)}.bind(this));
    var top=window.scrollY+r.top+24;var left=window.scrollX+r.left;this.menu.style.display="block";this.menu.style.top=top+"px";this.menu.style.left=left+"px";
    var self=this;this.menu.onclick=function(e){var item=e.target.closest(".text-editor__menu-item");if(!item)return;var cmd=item.getAttribute("data-command");var val=item.getAttribute("data-value");x(cmd,val||null);self.hideMenu();self.focus();self.refresh()}
  };
  Editor.prototype.hideMenu=function(){this.menu.style.display="none"};
  Editor.prototype.moveMenu=function(step){var all=Array.from(this.menu.querySelectorAll(".text-editor__menu-item"));if(!all.length)return;var idx=all.findIndex(function(i){return i.classList.contains("text-editor__menu-item--active")});if(idx===-1)idx=0;all[idx].classList.remove("text-editor__menu-item--active");idx=(idx+step+all.length)%all.length;all[idx].classList.add("text-editor__menu-item--active")};
  Editor.prototype.pickMenu=function(){var cur=this.menu.querySelector(".text-editor__menu-item--active");if(!cur)return;cur.click()};
  window.TextEditor=Editor
})();
