use crate::core::ast::Op;
use crate::error::ParseError;
use std::iter::Peekable;
use std::str::Chars;

pub fn parse_expression(expr: &str) -> Result<Vec<Op>, ParseError> {
    let mut output = Vec::new();
    let mut operators = Vec::new();
    let mut chars = expr.chars().peekable();

    while let Some(&c) = chars.peek() {
        match c {
            ' ' | '\t' | '\n' => {
                chars.next();
            }
            '0'..='9' | '.' => {
                let number = consume_number(&mut chars);
                output.push(Op::Const(number));
            }
            'x' => {
                output.push(Op::VarX);
                chars.next();
            }
            'y' => {
                output.push(Op::VarY);
                chars.next();
            }
            'z' => {
                output.push(Op::VarZ);
                chars.next();
            }
            '+' | '-' | '*' | '/' | '^' => {
                let op = c;
                chars.next();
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
            }
            '(' => {
                operators.push('(');
                chars.next();
            }
            ')' => {
                chars.next();
                while let Some(top) = operators.pop() {
                    if top == '(' {
                        break;
                    }
                    output.push(char_to_op(top));
                }
            }
            'a'..='z' | 'A'..='Z' => {
                let func = consume_identifier(&mut chars);
                operators.push(func_to_char(&func));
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
        '^' => 3,
        's' | 'c' | 'a' => 4, // sin, cos, abs
        _ => 0,
    }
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
        'a' => Op::Abs,
        _ => Op::Const(0.0),
    }
}

fn func_to_char(func: &str) -> char {
    match func {
        "sin" => 's',
        "cos" => 'c',
        "abs" => 'a',
        _ => '?',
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
}
