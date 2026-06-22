document.addEventListener('DOMContentLoaded', () => {
  // --- CLIENT ROUTING (SPA) ---
  const sections = document.querySelectorAll('main > section');
  const navLinks = document.querySelectorAll('.nav-links a');

  function handleRouting() {
    const hash = window.location.hash || '#home';
    let targetSection = document.querySelector(hash);
    
    if (!targetSection) {
      targetSection = document.getElementById('home');
    }

    sections.forEach(sec => sec.classList.remove('active-section'));
    navLinks.forEach(link => link.classList.remove('active'));

    targetSection.classList.add('active-section');
    
    const activeLink = document.querySelector(`.nav-links a[href="${hash}"]`);
    if (activeLink) {
      activeLink.classList.add('active');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    closeMobileMenu();
  }

  window.addEventListener('hashchange', handleRouting);

  // --- STICKY HEADER ---
  const header = document.getElementById('main-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // --- MOBILE MENU ---
  const burgerBtn = document.getElementById('mobile-menu-toggle');
  const navMenu = document.getElementById('nav-menu');

  burgerBtn.addEventListener('click', () => {
    burgerBtn.classList.toggle('active');
    navMenu.classList.toggle('active');
  });

  function closeMobileMenu() {
    burgerBtn.classList.remove('active');
    navMenu.classList.remove('active');
  }

  // --- SIDEBAR TOPIC SELECTOR ---
  const sidebarButtons = document.querySelectorAll('.sidebar-link');
  const lessonTopics = document.querySelectorAll('.lesson-topic');

  sidebarButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetTopicId = btn.getAttribute('data-topic');
      
      sidebarButtons.forEach(b => b.classList.remove('active'));
      lessonTopics.forEach(t => t.classList.remove('active-topic'));

      btn.classList.add('active');
      const targetEl = document.getElementById(targetTopicId);
      if (targetEl) {
        targetEl.classList.add('active-topic');
      }
    });
  });

  // --- CALL STACK VISUALIZER WIDGET ---
  const stackCanvas = document.getElementById('visualizer-stack-canvas');
  const btnPushA = document.getElementById('btn-push-funca');
  const btnPushB = document.getElementById('btn-push-funcb');
  const btnPop = document.getElementById('btn-pop-stack');
  const stackEmptyMsg = document.getElementById('stack-empty-msg');

  let stack = [];

  function updateStackUI() {
    if (stack.length === 0) {
      stackEmptyMsg.style.display = 'block';
    } else {
      stackEmptyMsg.style.display = 'none';
    }
  }

  btnPushA.addEventListener('click', () => {
    if (stack.length >= 5) {
      alert("Стек заповнений! Будь ласка, виконайте (Pop) попередні функції.");
      return;
    }
    const frame = document.createElement('div');
    frame.className = 'stack-frame';
    frame.textContent = 'funcA() — Рядок ' + (Math.floor(Math.random() * 20) + 1);
    stackCanvas.appendChild(frame);
    stack.push(frame);
    updateStackUI();
  });

  btnPushB.addEventListener('click', () => {
    if (stack.length >= 5) {
      alert("Стек заповнений! Виконайте Pop, щоб звільнити місце.");
      return;
    }
    const frame = document.createElement('div');
    frame.className = 'stack-frame';
    frame.style.background = 'linear-gradient(135deg, var(--accent-color), #8b5cf6)';
    frame.textContent = 'funcB() — Рядок ' + (Math.floor(Math.random() * 25) + 1);
    stackCanvas.appendChild(frame);
    stack.push(frame);
    updateStackUI();
  });

  btnPop.addEventListener('click', () => {
    if (stack.length === 0) return;
    const topFrame = stack.pop();
    topFrame.classList.add('pop-animation');
    
    // Remove element after transition completes
    setTimeout(() => {
      topFrame.remove();
      updateStackUI();
    }, 280);
  });

  // --- JS LIVE CONSOLE SANDBOX ---
  const codeTemplateSelect = document.getElementById('code-template');
  const codeTextarea = document.getElementById('terminal-code');
  const btnRunCode = document.getElementById('btn-run-code');
  const btnClearTerminal = document.getElementById('btn-clear-terminal');
  const terminalOutput = document.getElementById('terminal-output');

  const jsTemplates = {
    welcome: 'const user = "Софія";\nlet age = 19;\nconsole.log("Привіт, я " + user);\nconsole.log("Вік: " + str(age) + " років!");',
    closures: 'function createCounter() {\n    let count = 0;\n    return () => {\n        count = count + 1;\n        return count;\n    };\n}\nconst count = createCounter();\nconsole.log(count());\nconsole.log(count());',
    arrays: 'const numbers = [2, 4, 6];\n// Додамо 10 до кожного елемента\nconst res = numbers.map(x => x + 10);\nconsole.log("Результат масиву: " + res.join(", "));',
    custom: '// Напишіть свій JS код тут\nconst developer = "Пєткова Софія";\nconsole.log("Автор енциклопедії: " + developer);'
  };

  // Default Template
  codeTextarea.value = jsTemplates.welcome;

  codeTemplateSelect.addEventListener('change', (e) => {
    codeTextarea.value = jsTemplates[e.target.value] || "";
  });

  btnRunCode.addEventListener('click', () => {
    const rawCode = codeTextarea.value.trim();
    terminalOutput.textContent = ">>> Виконання JS коду...\n";

    setTimeout(() => {
      try {
        const logs = interpretJavaScriptMock(rawCode);
        terminalOutput.textContent = logs.join('\n');
      } catch (err) {
        terminalOutput.textContent = `>>> Помилка виконання: \n    ${err.message}`;
      }
    }, 400);
  });

  btnClearTerminal.addEventListener('click', () => {
    terminalOutput.textContent = ">>> Консоль очищена. Очікування запуску...";
  });

  // Safe mock JavaScript sandbox interpreter logic
  function interpretJavaScriptMock(code) {
    const lines = code.split('\n');
    const outputs = [];
    const variables = {};
    const closures = {};

    for (let i = 0; i < lines.length; i++) {
      let line = lines[i].trim();
      if (!line || line.startsWith('//') || line.startsWith('/*') || line.startsWith('*')) continue;

      // Handle console.log statement
      const logMatch = line.match(/^console\.log\((.*)\);?$/);
      if (logMatch) {
        const expression = logMatch[1].trim();
        const evaluated = evaluateExpression(expression, variables, closures);
        outputs.push(evaluated);
        continue;
      }

      // Handle variable definitions (const user = "Софія" or let count = createCounter())
      const varMatch = line.match(/^(const|let|var)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(.+);?$/);
      if (varMatch) {
        const varName = varMatch[2];
        let varValExpr = varMatch[3].trim();
        if (varValExpr.endsWith(';')) varValExpr = varValExpr.slice(0, -1);

        // Closures call handler e.g. count()
        if (varValExpr.endsWith('()') && closures[varValExpr.slice(0, -2)]) {
          const closureName = varValExpr.slice(0, -2);
          variables[varName] = closures[closureName]();
        } else if (varValExpr.startsWith('"') && varValExpr.endsWith('"')) {
          variables[varName] = varValExpr.slice(1, -1);
        } else if (varValExpr.startsWith("'") && varValExpr.endsWith("'")) {
          variables[varName] = varValExpr.slice(1, -1);
        } else if (!isNaN(varValExpr)) {
          variables[varName] = Number(varValExpr);
        } else if (varValExpr.startsWith('[') && varValExpr.endsWith(']')) {
          // Parse basic array
          const arrItems = varValExpr.slice(1, -1).split(',').map(x => Number(x.trim()));
          variables[varName] = arrItems;
        } else {
          variables[varName] = varValExpr;
        }
        continue;
      }

      // Handle array map: const res = numbers.map(x => x + 10);
      const mapMatch = line.match(/^const\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*([a-zA-Z_][a-zA-Z0-9_]*)\.map\(\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*=>\s*(.+)\);?$/);
      if (mapMatch) {
        const destVar = mapMatch[1];
        const srcVar = mapMatch[2];
        const arrowArg = mapMatch[3];
        const bodyExpr = mapMatch[4].trim();

        const srcArray = variables[srcVar];
        if (Array.isArray(srcArray)) {
          const resArray = srcArray.map(item => {
            // Evaluates simple expressions like 'x + 10'
            const parts = bodyExpr.split('+').map(p => p.trim());
            let sum = 0;
            parts.forEach(p => {
              if (p === arrowArg) sum += item;
              else if (!isNaN(p)) sum += Number(p);
            });
            return sum;
          });
          variables[destVar] = resArray;
        }
        continue;
      }

      // Handle closure function declarations (createCounter)
      if (line.startsWith('function createCounter() {')) {
        let closureCount = 0;
        closures['count'] = () => {
          closureCount++;
          return closureCount;
        };
        // Skip over function block lines
        let j = i + 1;
        while (j < lines.length && !lines[j].trim().startsWith('}')) {
          j++;
        }
        i = j;
        continue;
      }

      throw new Error(`Симулятор підтримує змінні, масиви, замикання та console.log(). Перевірте синтаксис на рядку: "${line}"`);
    }

    return outputs.length > 0 ? outputs : [">>> Виконання завершено"];
  }

  function evaluateExpression(expr, variables, closures) {
    // Process closures functions inside print expression: e.g. count()
    if (expr.endsWith('()')) {
      const funcName = expr.slice(0, -2);
      if (closures[funcName]) {
        return closures[funcName]();
      }
    }

    // Process joins: arrays.join(", ")
    const joinMatch = expr.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\.join\((.*)\)$/);
    if (joinMatch) {
      const arrVarName = joinMatch[1];
      const sep = joinMatch[2].replace(/['"]/g, '').trim();
      const arr = variables[arrVarName];
      if (Array.isArray(arr)) {
        return arr.join(sep);
      }
    }

    const tokens = expr.split('+').map(t => t.trim());
    let result = '';

    for (let token of tokens) {
      // String literals
      if ((token.startsWith('"') && token.endsWith('"')) || (token.startsWith("'") && token.endsWith("'"))) {
        result += token.slice(1, -1);
      }
      // Wrapper str()
      else if (token.startsWith('str(') && token.endsWith(')')) {
        const innerVar = token.slice(4, -1).trim();
        result += String(variables[innerVar] !== undefined ? variables[innerVar] : innerVar);
      }
      // Variables
      else if (variables[token] !== undefined) {
        result += variables[token];
      }
      // Numbers
      else if (!isNaN(token)) {
        result += token;
      }
      // Fallback
      else {
        result += token;
      }
    }
    return result;
  }

  // --- CONTACT FEEDBACK FORM ---
  const feedbackForm = document.getElementById('feedback-form');
  const successModal = document.getElementById('success-modal');
  const btnCloseModal = document.getElementById('btn-close-modal');

  feedbackForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('form-name').value.trim();
    const emailInput = document.getElementById('form-email').value.trim();
    const msgInput = document.getElementById('form-message').value.trim();

    if (nameInput && emailInput && msgInput) {
      successModal.classList.add('active');
      feedbackForm.reset();
    }
  });

  btnCloseModal.addEventListener('click', () => {
    successModal.classList.remove('active');
  });

  successModal.addEventListener('click', (e) => {
    if (e.target === successModal) {
      successModal.classList.remove('active');
    }
  });

  // Run initial routing logic
  handleRouting();
});
