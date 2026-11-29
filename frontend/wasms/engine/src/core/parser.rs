use crate::core::ast::Op;
use crate::error::ParseError;
use std::iter::Peekable;
use std::str::Chars;

pub fn parse_expression(expr: &str) -> Result<Vec<Op>, ParseError> {
    let mut output = Vec::new();
    let mut operators = Vec::new();
    let mut chars = expr.chars().peekable();
    let mut expect_operand = true;

    while let Some(&c) = chars.peek() {
        if c.is_whitespace() {
            chars.next();
            continue;
        }

        if !expect_operand
            && (c == '(' || c.is_ascii_digit() || c == '.' || c.is_ascii_alphabetic())
        {
            push_operator('*', &mut operators, &mut output)?;
            expect_operand = true;
            continue;
        }

        match c {
            ' ' | '\t' | '\n' => {
                chars.next();
            }
            '0'..='9' | '.' => {
                expect_operand = false;
                let number = consume_number(&mut chars);
                output.push(Op::Const(number));
            }
            'x' => {
                output.push(Op::VarX);
                chars.next();
                expect_operand = false;
            }
            'y' => {
                output.push(Op::VarY);
                chars.next();
                expect_operand = false;
            }
            'z' => {
                output.push(Op::VarZ);
                chars.next();
                expect_operand = false;
            }
            '+' | '-' | '*' | '/' | '^' => {
                chars.next();
                let op = if expect_operand {
                    match c {
                        '-' => '~',
                        '+' => continue,
                        _ => return Err(ParseError::UnexpectedChar { char: c }),
                    }
                } else {
                    expect_operand = true;
                    c
                };
                push_operator(op, &mut operators, &mut output)?;
            }
            '(' => {
                operators.push('(');
                chars.next();
                expect_operand = true;
            }
            ')' => {
                chars.next();
                while let Some(top) = operators.pop() {
                    if top == '(' {
                        break;
                    }
                    output.push(char_to_op(top));
                }
                expect_operand = false;
            }
            'a'..='z' | 'A'..='Z' => {
                let ident = consume_identifier(&mut chars);
                match ident.as_str() {
                    "pi" => {
                        output.push(Op::Const(std::f64::consts::PI));
                        expect_operand = false;
                    }
                    "e" => {
                        output.push(Op::Const(std::f64::consts::E));
                        expect_operand = false;
                    }
                    _ => operators.push(func_to_char(&ident)?),
                }
            }
            _ if c.is_whitespace() => {
                chars.next();
            }
            _ => {
                chars.next();
            }
        }
    }
    while let Some(op) = operators.pop() {
        if op == '(' {
            return Err(ParseError::UnclosedParen);
        }
        output.push(char_to_op(op));
    }
    Ok(output)
}

fn precedence(op: char) -> u8 {
    match op {
        '+' | '-' => 1,
        '*' | '/' => 2,
        '~' => 3, // unary minus
        '^' => 4,
        's' | 'c' | 't' | 'a' => 5, // sin, cos, tan, abs
        _ => 0,
    }
}

fn push_operator(
    op: char,
    operators: &mut Vec<char>,
    output: &mut Vec<Op>,
) -> Result<(), ParseError> {
    while let Some(&top) = operators.last() {
        if top == '(' || precedence(top) < precedence(op) {
            break;
        }
        if precedence(top) == precedence(op) && (op == '^') {
            break;
        }
        output.push(char_to_op(operators.pop().unwrap()));
    }
    operators.push(op);
    Ok(())
}

fn char_to_op(c: char) -> Op {
    match c {
        '+' => Op::Add,
        '-' => Op::Sub,
        '*' => Op::Mul,
        '/' => Op::Div,
        '^' => Op::Pow,
        's' => Op::Sin,
        'c' => Op::Cos,
        't' => Op::Tan,
        'a' => Op::Abs,
        '~' => Op::Neg,
        _ => Op::Const(0.0),
    }
}

fn func_to_char(func: &str) -> Result<char, ParseError> {
    match func {
        "sin" => Ok('s'),
        "cos" => Ok('c'),
        "tan" => Ok('t'),
        "abs" => Ok('a'),
        _ => Err(ParseError::UnknownFunction {
            name: func.to_string(),
        }),
    }
}

fn consume_number(chars: &mut Peekable<Chars>) -> f64 {
    let mut num_str = String::new();
    while let Some(&c) = chars.peek() {
        if c.is_ascii_digit() || c == '.' {
            num_str.push(chars.next().unwrap());
        } else {
            break;
        }
    }
    num_str.parse().unwrap_or(0.0)
}

fn consume_identifier(chars: &mut Peekable<Chars>) -> String {
    let mut id = String::new();
    while let Some(&c) = chars.peek() {
        if c.is_ascii_alphabetic() {
            id.push(chars.next().unwrap());
        } else {
            break;
        }
    }
    id.to_lowercase()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn unclosed_paren_is_rejected() {
        assert_eq!(parse_expression("(x + 1"), Err(ParseError::UnclosedParen));
    }

    #[test]
    fn tan_compiles_to_its_own_op() {
        assert_eq!(parse_expression("tan(x)").unwrap(), vec![Op::VarX, Op::Tan]);
    }

    #[test]
    fn unknown_function_is_rejected() {
        assert_eq!(
            parse_expression("sqrt(x)"),
            Err(ParseError::UnknownFunction {
                name: "sqrt".to_string()
            })
        );
    }

    #[test]
    fn pi_and_e_are_constants_not_functions() {
        assert_eq!(
            parse_expression("pi").unwrap(),
            vec![Op::Const(std::f64::consts::PI)]
        );
        assert_eq!(
            parse_expression("e").unwrap(),
            vec![Op::Const(std::f64::consts::E)]
        );
    }
}
