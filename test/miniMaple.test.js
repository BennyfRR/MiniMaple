// test/miniMaple.test.js
const { 
    diff, 
    parseTerms, 
    differentiateSingleTerm, 
    formatTerm 
} = require('../src/miniMaple');

describe('Интеграционные тесты MiniMaple', () => {
    test('дифференцирует 4*x^3 по x', () => {
        expect(diff('4*x^3', 'x')).toBe('12*x^2');
    });

    test('дифференцирует 4*x^3 по y', () => {
        expect(diff('4*x^3', 'y')).toBe('0');
    });

    test('дифференцирует 4*x^3 - x^2 по x', () => {
        expect(diff('4*x^3 - x^2', 'x')).toBe('12*x^2 - 2*x');
    });

    test('дифференцирует x по x', () => {
        expect(diff('x', 'x')).toBe('1');
    });

    test('дифференцирует 5 по x', () => {
        expect(diff('5', 'x')).toBe('0');
    });

    test('дифференцирует -3*x^2 по x', () => {
        expect(diff('-3*x^2', 'x')).toBe('-6*x');
    });

    test('дифференцирует x + x^2 по x', () => {
        expect(diff('x + x^2', 'x')).toBe('1 + 2*x');
    });

    test('обрабатывает пробелы в выражении', () => {
        expect(diff('4 * x^3 - x^2', 'x')).toBe('12*x^2 - 2*x');
    });
});

describe('Функция parseTerms', () => {
    test('парсит простое выражение', () => {
        const result = parseTerms('4*x^3-x^2');
        expect(result).toEqual([
            { coefficient: 1, term: '4*x^3' },
            { coefficient: -1, term: 'x^2' }
        ]);
    });

    test('парсит выражение начинающееся с минуса', () => {
        const result = parseTerms('-x^2+3*x');
        expect(result).toEqual([
            { coefficient: -1, term: 'x^2' },
            { coefficient: 1, term: '3*x' }
        ]);
    });

    test('парсит выражение с одним термином', () => {
        const result = parseTerms('5*x^3');
        expect(result).toEqual([
            { coefficient: 1, term: '5*x^3' }
        ]);
    });

    test('парсит выражение с несколькими операторами подряд', () => {
        const result = parseTerms('x++2*x');
        expect(result).toEqual([
            { coefficient: 1, term: 'x' },
            { coefficient: 1, term: '2*x' }
        ]);
    });
});

describe('Функция differentiateSingleTerm', () => {
    test('дифференцирует термин с коэффициентом и степенью', () => {
        expect(differentiateSingleTerm('4*x^3', 1, 'x')).toBe('12*x^2');
    });

    test('дифференцирует простую переменную', () => {
        expect(differentiateSingleTerm('x', 1, 'x')).toBe('1');
    });

    test('обрабатывает термин с отрицательным знаком', () => {
        expect(differentiateSingleTerm('x^2', -1, 'x')).toBe('-2*x');
    });

    test('обрабатывает термин с десятичным коэффициентом', () => {
        expect(differentiateSingleTerm('2.5*x^3', 1, 'x')).toBe('7.5*x^2');
    });

    test('возвращает null для термина без переменной', () => {
        expect(differentiateSingleTerm('5', 1, 'x')).toBeNull();
    });

    test('выбрасывает ошибку для некорректного формата степени', () => {
        expect(() => differentiateSingleTerm('x^abc', 1, 'x')).toThrow('Invalid power: abc');
    });

    test('выбрасывает ошибку для некорректного формата термина', () => {
        expect(() => differentiateSingleTerm('sin(x)', 1, 'x')).toThrow('Invalid term format: sin(x)');
    });
});

describe('Функция formatTerm', () => {
    test('форматирует термин с коэффициентом и степенью', () => {
        expect(formatTerm(12, 'x', 2)).toBe('12*x^2');
    });

    test('форматирует термин без коэффициента', () => {
        expect(formatTerm(1, 'x', 2)).toBe('x^2');
    });

    test('форматирует термин с коэффициентом 0', () => {
        expect(formatTerm(0, 'x', 3)).toBe('0');
    });

    test('форматирует термин с отрицательным коэффициентом и степенью 0', () => {
        expect(formatTerm(-5, 'x', 0)).toBe('-5');
    });

    test('форматирует термин с коэффициентом 1 и степенью 0', () => {
        expect(formatTerm(1, 'x', 0)).toBe('1');
    });

    test('форматирует термин с коэффициентом -1 и степенью 1', () => {
        expect(formatTerm(-1, 'x', 1)).toBe('-x');
    });

    test('форматирует термин с коэффициентом -1 и степенью > 1', () => {
        expect(formatTerm(-1, 'x', 2)).toBe('-x^2');
    });

    test('форматирует термин с положительным коэффициентом и степенью 1', () => {
        expect(formatTerm(3, 'x', 1)).toBe('3*x');
    });

    test('форматирует термин с положительным коэффициентом и степенью > 1', () => {
        expect(formatTerm(3, 'x', 2)).toBe('3*x^2');
    });
});

describe('Крайние случаи и обработка ошибок', () => {
    test('обрабатывает пустое выражение', () => {
        expect(() => diff('', 'x')).toThrow('Expression and variable are required');
    });

    test('обрабатывает null выражение', () => {
        expect(() => diff(null, 'x')).toThrow('Expression and variable are required');
    });

    test('обрабатывает undefined переменную', () => {
        expect(() => diff('x', undefined)).toThrow('Expression and variable are required');
    });

    test('обрабатывает некорректную длину переменной', () => {
        expect(() => diff('x^2', 'xy')).toThrow('Variable must be a single character');
    });

    test('обрабатывает пустую переменную', () => {
        expect(() => diff('x^2', '')).toThrow('Expression and variable are required');
    });
});

describe('Сложные выражения', () => {
    test('обрабатывает несколько терминов с одной переменной', () => {
        expect(diff('x + x^2 + x^3', 'x')).toBe('1 + 2*x + 3*x^2');
    });

    test('обрабатывает термины без явного коэффициента', () => {
        expect(diff('x^2 + x', 'x')).toBe('2*x + 1');
    });

    test('обрабатывает отрицательные термины', () => {
        expect(diff('-x^2 - x', 'x')).toBe('-2*x - 1');
    });

    test('обрабатывает смешанные положительные и отрицательные термины', () => {
        expect(diff('x^2 - x + 3*x^3', 'x')).toBe('2*x - 1 + 9*x^2');
    });

    test('обрабатывает термин с коэффициентом 1', () => {
        expect(diff('1*x^2', 'x')).toBe('2*x');
    });

    test('обрабатывает термин с коэффициентом -1', () => {
        expect(diff('-1*x^2', 'x')).toBe('-2*x');
    });
});

describe('Крайние случаи степеней', () => {
    test('обрабатывает степень 0', () => {
        expect(diff('x^0', 'x')).toBe('0');
    });

    test('обрабатывает степень 1 явно', () => {
        expect(diff('x^1', 'x')).toBe('1');
    });

    test('обрабатывает большие степени', () => {
        expect(diff('x^10', 'x')).toBe('10*x^9');
    });

    test('обрабатывает десятичные коэффициенты', () => {
        expect(diff('2.5*x^2', 'x')).toBe('5*x');
    });
});

describe('Сложные имена переменных', () => {
    test('обрабатывает разные имена переменных', () => {
        expect(diff('4*y^3', 'y')).toBe('12*y^2');
    });

    test('обрабатывает переменную "a"', () => {
        expect(diff('a^2 + 2*a', 'a')).toBe('2*a + 2');
    });

    test('различает разные переменные', () => {
        expect(diff('x^2 + y^2', 'x')).toBe('2*x');
        expect(diff('x^2 + y^2', 'y')).toBe('2*y');
    });
});

describe('Вариации формата выражений', () => {
    test('обрабатывает выражения без пробелов', () => {
        expect(diff('4*x^3-x^2+2*x', 'x')).toBe('12*x^2 - 2*x + 2');
    });

    test('обрабатывает выражения с лишними пробелами', () => {
        expect(diff('  4 * x^3  -  x^2  ', 'x')).toBe('12*x^2 - 2*x');
    });

    test('обрабатывает выражения из одного символа', () => {
        expect(diff('x', 'x')).toBe('1');
    });

    test('обрабатывает константные выражения', () => {
        expect(diff('42', 'x')).toBe('0');
        expect(diff('-7', 'x')).toBe('0');
    });
});

describe('Случаи ошибок', () => {
    test('обрабатывает некорректную степень в выражении', () => {
        expect(() => diff('x^abc', 'x')).toThrow('Invalid power: abc');
    });

    test('обрабатывает некорректные вызовы функций', () => {
        expect(() => diff('sin(x)', 'x')).toThrow('Invalid term format: sin(x)');
    });

    test('обрабатывает неправильно сформированные выражения', () => {
        expect(() => diff('x**2', 'x')).toThrow('Invalid term format: x**2');
    });
});

describe('Интеграция с UI (тестирование DOM)', () => {
    beforeEach(() => {
        global.originalDocument = global.document;
        global.originalWindow = global.window;
        
        global.document = {
            addEventListener: jest.fn(),
            getElementById: jest.fn(),
            createElement: jest.fn(() => ({
                classList: { add: jest.fn() },
                addEventListener: jest.fn(),
                textContent: ''
            }))
        };
        
        global.window = {};
    });

    afterEach(() => {
        global.document = global.originalDocument;
        global.window = global.originalWindow;
    });

    test('функция настройки UI существует когда document определен', () => {
        expect(() => {
            require('../src/miniMaple');
        }).not.toThrow();
    });

    test('функция diff работает независимо от UI', () => {
        expect(diff('x^2', 'x')).toBe('2*x');
        expect(diff('4*x^3', 'x')).toBe('12*x^2');
    });
});

describe('Функциональность специфичная для DOM', () => {
    test('настройка обработчиков UI не ломает основную функциональность', () => {
        const mockButton = {
            addEventListener: jest.fn()
        };
        
        const mockDocument = {
            getElementById: jest.fn((id) => {
                if (id === 'differentiateButton') return mockButton;
                return null;
            }),
            addEventListener: jest.fn()
        };

        const originalDocument = global.document;
        global.document = mockDocument;

        try {
            jest.resetModules();
            require('../src/miniMaple');
            
            expect(mockDocument.addEventListener).toHaveBeenCalledWith('DOMContentLoaded', expect.any(Function));
            
            const domContentLoadedHandler = mockDocument.addEventListener.mock.calls.find(
                call => call[0] === 'DOMContentLoaded'
            )[1];
            
            domContentLoadedHandler();
            
            expect(mockDocument.getElementById).toHaveBeenCalledWith('differentiateButton');
            expect(mockButton.addEventListener).toHaveBeenCalledWith('click', expect.any(Function));
            
        } finally {
            global.document = originalDocument;
        }
    });
});

// Дополнительные крайние случаи для максимального покрытия
describe('Дополнительные крайние случаи', () => {
    test('обрабатывает термины только с переменной без коэффициента и степени', () => {
        expect(diff('x', 'x')).toBe('1');
    });

    test('обрабатывает термины с явным коэффициентом 1', () => {
        expect(diff('1*x', 'x')).toBe('1');
    });

    test('обрабатывает термины с отрицательным коэффициентом и без переменной', () => {
        expect(diff('-5', 'x')).toBe('0');
    });

    test('обрабатывает сложное выражение с несколькими переменными', () => {
        expect(diff('x^2 + y^3 + z', 'x')).toBe('2*x');
    });

    test('обрабатывает выражение только с константами', () => {
        expect(diff('10 + 20 - 5', 'x')).toBe('0');
    });
});