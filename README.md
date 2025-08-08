# 🌙 Moonizer

**Advanced Data Processing & Analytics Platform**

A powerful, browser-based CSV analysis tool that transforms raw data into actionable insights. Built with React, TypeScript, and modern web technologies.

## ✨ Features

### 🔄 Data Transformations
- **Null Handling**: Fill with mean, median, mode, custom values, or "Unknown"
- **Numeric Scaling**: Min-Max normalization, Z-score standardization, Robust scaling, Log transforms
- **Categorical Encoding**: One-Hot, Ordinal, Frequency encoding, Rare category bucketing
- **Outlier Management**: IQR-based clipping and detection
- **Text Processing**: Case conversion, trimming, find & replace

### 📊 Data Analysis
- **Smart Type Detection**: Automatic classification of Numeric, Categorical, and Unique columns
- **Statistical Insights**: Mean, median, mode, standard deviation, null counts, unique values
- **Real-time Analysis**: Instant re-analysis after each transformation

### 🎯 User Experience
- **Undo/Redo System**: Full transformation history with 50-operation deep tracking
- **Multi-Dataset Management**: Work with multiple CSV files simultaneously
- **Advanced Export**: Column selection, format options (CSV, JSON, ZIP), transformation logs
- **Responsive Design**: Beautiful dark theme with professional UI

### 🚀 Performance
- **Client-Side Processing**: No server required, your data stays private
- **Memory Efficient**: Optimized for large datasets
- **Fast CSV Parsing**: Powered by PapaParse for reliable data handling

## 🛠️ Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/asoron/moonizer.git
cd moonizer

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) to view the application.

### Build for Production

```bash
npm run build
npm run preview
```

## 📁 Project Structure

```
moonizer/
├── src/
│   ├── app/                    # Application entry point
│   ├── features/
│   │   ├── data-table/         # Data viewing and table management
│   │   ├── data-upload/        # CSV file upload and parsing
│   │   ├── column-analysis/    # Column statistics and transformations
│   │   └── dataset-manager/    # Multi-dataset management and export
│   ├── lib/                    # Utilities (CSV parsing, data analysis)
│   ├── state/                  # Zustand state management
│   ├── styles/                 # CSS styling
│   └── types/                  # TypeScript type definitions
├── public/
│   └── large-sample.csv        # Sample dataset for testing
└── package.json
```

## 🎮 Usage

1. **Upload CSV**: Drag & drop or select a CSV file
2. **Explore Data**: View automatic column analysis and statistics
3. **Transform Data**: Apply various transformations using the column editor
4. **Undo/Redo**: Navigate through your transformation history
5. **Export Results**: Download processed data with optional transformation logs

### Try the Demo
Click "Try Sample Dataset" to load employee data and test all features without uploading your own files.

## 🧪 Sample Transformations

```javascript
// Fill nulls with column mean
fillNullsWithMean('salary')

// Normalize numeric values to 0-1 range
normalizeMinMax('age')

// One-hot encode categorical data
oneHotEncode('department')

// Clip outliers using IQR method
clipOutliersIQR('salary', 1.5)
```

## 🔧 Tech Stack

- **Frontend**: React 18, TypeScript
- **State Management**: Zustand
- **Data Processing**: PapaParse, custom analysis engine
- **Table**: TanStack Table v8
- **Styling**: Custom CSS with CSS variables
- **Build Tool**: Vite
- **Development**: ESLint, TypeScript strict mode

## 📈 Roadmap

- [ ] Date/time feature engineering
- [ ] Advanced text processing (regex patterns, splitting)
- [ ] Column operations (merge, split, formulas)
- [ ] Data quality assessment tools
- [ ] Visualization components

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Asoron** - [GitHub](https://github.com/asoron)

---

⭐ Star this repository if you find it helpful!