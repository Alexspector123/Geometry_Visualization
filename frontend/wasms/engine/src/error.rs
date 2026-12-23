use std::fmt;

#[derive(Debug, Clone, PartialEq)]
pub enum ParseError {
    UnclosedParen,
    StackUnderflow,
    StackOverflow { max: usize },
    UnexpectedChar { char: char },
    UnknownFunction { name: String },
}

impl fmt::Display for ParseError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            ParseError::UnclosedParen => write!(f, "Mismatched parentheses: unclosed '('"),
            ParseError::StackUnderflow => write!(f, "Missing operand"),
            ParseError::StackOverflow { max } => {
                write!(f, "Expression too deeply nested (max {max} operands)")
            }
            ParseError::UnexpectedChar { char } => {
                write!(f, "Invalid character: {char}")
            }
            ParseError::UnknownFunction { name } => {
                write!(f, "Unknown function or name: {name}")
            }
        }
    }
}

impl std::error::Error for ParseError {}

#[derive(Debug, Clone, PartialEq)]
pub enum MathError {
    /// `edge_key = grid_key * 3 + axis` must fit in u64
    DepthTooLarge { depth: u32, max: u32 },
}

impl fmt::Display for MathError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            MathError::DepthTooLarge { depth, max } => {
                write!(f, "Grid depth {depth} exceeds maximum {max}")
            }
        }
    }
}

impl std::error::Error for MathError {}
