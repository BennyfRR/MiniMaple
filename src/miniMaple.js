// Основная функция дифференцирования
function diff(expression, variable) {
     if (!expression || !variable) {
        throw new Error('Expression and variable are required');
    }
    
    // ДОБАВЬТЕ ЭТУ ПРОВЕРКУ:
    if (variable.length !== 1) {
        throw new Error('Variable must be a single character');
    }
    
    const cleaned = expression.replace(/\s/g, '');
    
    if (!cleaned.includes(variable)) {
        return '0';
    }
    
    const terms = parseTerms(cleaned);
    let resultTerms = [];
    
    for (const termObj of terms) {
        const derivative = differentiateSingleTerm(termObj.term, termObj.coefficient, variable);
        if (derivative && derivative !== '0') {
            resultTerms.push(derivative);
        }
    }
    
    if (resultTerms.length === 0) {
        return '0';
    }
    
    let result = resultTerms.join(' + ').replace(/\+\s+-/g, '- ');
    return result;
}

// Разбивка на термины
function parseTerms(expression) {
    if (expression === '') return [];
    
    const terms = [];
    let currentTerm = '';
    let currentSign = 1;
    
    for (let i = 0; i < expression.length; i++) {
        const char = expression[i];
        
        if (char === '+' || char === '-') {
            if (currentTerm !== '') {
                terms.push({
                    coefficient: currentSign,
                    term: currentTerm
                });
                currentTerm = '';
            }
            currentSign = char === '+' ? 1 : -1;
        } else {
            currentTerm += char;
        }
    }
    
    if (currentTerm !== '') {
        terms.push({
            coefficient: currentSign,
            term: currentTerm
        });
    }
    
    return terms;
}

// Дифференцирование одного термина
function differentiateSingleTerm(term, sign, variable) {
    if (!term.includes(variable)) {
        return null;
    }
    
    let coefficient = 1;
    let power = 1;
    let remainingTerm = term;
    
    // Извлечение коэффициента
    const coefficientMatch = remainingTerm.match(/^([+-]?[\d\.]*)\*/);
    if (coefficientMatch) {
        const coeffStr = coefficientMatch[1];
        if (coeffStr === '' || coeffStr === '+') coefficient = 1;
        else if (coeffStr === '-') coefficient = -1;
        else coefficient = parseFloat(coeffStr);
        
        remainingTerm = remainingTerm.substring(coefficientMatch[0].length);
    }
    
    // Анализ переменной и степени
    if (remainingTerm === variable) {
        power = 1;
    } else if (remainingTerm.startsWith(variable + '^')) {
        const powerStr = remainingTerm.substring(variable.length + 1);
        power = parseInt(powerStr, 10);
        if (isNaN(power)) {
            throw new Error(`Invalid power: ${powerStr}`);
        }
    } else {
        throw new Error(`Invalid term format: ${term}`);
    }
    
    const newCoefficient = sign * coefficient * power;
    const newPower = power - 1;
    
    return formatTerm(newCoefficient, variable, newPower);
}

// Форматирование термина
function formatTerm(coefficient, variable, power) {
    if (coefficient === 0) return '0';
    
    let result = '';
    
    // Коэффициент
    if (coefficient !== 1 || power === 0) {
        if (coefficient === -1 && power !== 0) {
            result += '-';
        } else {
            result += coefficient;
        }
    }
    
    // Переменная и степень
    if (power > 0) {
        if (result !== '' && result !== '-') {
            result += '*';
        }
        result += variable;
        
        if (power > 1) {
            result += '^' + power;
        }
    }
    
    return result;
}

// UI часть (только для браузера)
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
        const button = document.getElementById('differentiateButton');
        if (button) {
            button.addEventListener('click', function() {
                const expression = document.getElementById('expression').value;
                const variable = document.getElementById('variable').value;
                const resultDiv = document.getElementById('result');
                
                try {
                    if (!expression.trim()) throw new Error('Expression cannot be empty');
                    if (!variable.trim() || variable.length !== 1) throw new Error('Variable must be a single character');
                    
                    const result = diff(expression, variable);
                    resultDiv.textContent = result;
                    resultDiv.className = 'result';
                } catch (error) {
                    resultDiv.textContent = `Error: ${error.message}`;
                    resultDiv.className = 'result error';
                }
            });
        }
    });
}

// Экспорт для тестирования
module.exports = {
    diff,
    parseTerms,
    differentiateSingleTerm,
    formatTerm
};