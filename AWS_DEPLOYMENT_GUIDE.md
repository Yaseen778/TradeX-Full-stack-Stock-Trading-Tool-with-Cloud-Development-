# 🚀 TradeX AWS Deployment Guide

Complete step-by-step guide to deploy your MERN stack TradeX application on AWS using the simplest approach.

## 📋 Prerequisites

- AWS Account (free tier eligible)
- Git installed on your local machine
- Basic knowledge of terminal/command line
- Your TradeX project ready with MongoDB Atlas connected

---

## 🗄️ Phase 1: MongoDB Atlas Setup ✅

**Status: COMPLETED** - Your MongoDB Atlas is already connected and working!

### Current Configuration:
- **Database**: `TradeX` (MongoDB Atlas)
- **Connection**: `mongodb+srv://TradeX:Yaseen10@tradexcluster.7oidppq.mongodb.net/TradeX`
- **Status**: ✅ Connected and working

---

## 🖥️ Phase 2: EC2 Backend Deployment

### Step 1: Launch EC2 Instance

1. **Go to AWS EC2 Console**
   ```
   https://console.aws.amazon.com/ec2/
   ```

2. **Launch Instance**
   - Click "Launch Instance"
   - Name: `tradex-backend`
   - AMI: Amazon Linux 2023 (Free tier eligible)
   - Instance type: `t2.micro` (Free tier)
   - Key pair: Create new or use existing
   - Security group: Create new (we'll configure later)
   - Storage: 8 GB (Free tier)

3. **Configure Security Group**
   - Security group name: `tradex-sg`
   - Description: `Security group for TradeX application`
   - Add these rules:
     ```
     SSH (22) - My IP
     HTTP (80) - Anywhere (0.0.0.0/0)
     Custom TCP (3002) - Anywhere (0.0.0.0/0)
     ```

4. **Launch and Download Key Pair**
   - Download the `.pem` file
   - Note the public IP address

### Step 2: Connect to EC2 Instance

1. **SSH into your instance**
   ```bash
   # Replace with your key file and IP
   ssh -i "your-key.pem" ec2-user@YOUR_EC2_PUBLIC_IP
   ```

2. **Update system**
   ```bash
   sudo yum update -y
   ```

### Step 3: Install Node.js

1. **Install Node.js 18+**
   ```bash
   # Install Node.js using NodeSource repository
   curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
   sudo yum install -y nodejs
   
   # Verify installation
   node --version
   npm --version
   ```

2. **Install PM2 for process management**
   ```bash
   sudo npm install -g pm2
   ```

### Step 4: Deploy Backend Code

1. **Clone your repository**
   ```bash
   # Install git if not present
   sudo yum install -y git
   
   # Clone your repository (replace with your actual repo URL)
   git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
   cd YOUR_REPO/backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment file**
   ```bash
   nano .env
   ```
   
   Add your environment variables:
   ```env
   MONGO_URL=mongodb+srv://TradeX:Yaseen10@tradexcluster.7oidppq.mongodb.net/TradeX?retryWrites=true&w=majority
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   PORT=3002
   NODE_ENV=production
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   ```

4. **Start the application with PM2**
   ```bash
   # Start the application
   pm2 start index.js --name "tradex-backend"
   
   # Save PM2 configuration
   pm2 save
   
   # Setup PM2 to start on boot
   pm2 startup
   # Follow the instructions it provides
   ```

5. **Verify the application is running**
   ```bash
   # Check PM2 status
   pm2 status
   
   # Check logs
   pm2 logs tradex-backend
   
   # Test health endpoint
   curl http://localhost:3002/health
   ```

### Step 5: Configure Nginx (Optional but Recommended)

1. **Install Nginx**
   ```bash
   sudo yum install -y nginx
   ```

2. **Configure Nginx**
   ```bash
   sudo nano /etc/nginx/conf.d/tradex.conf
   ```
   
   Add this configuration:
   ```nginx
   server {
       listen 80;
       server_name YOUR_EC2_PUBLIC_IP;
       
       location / {
           proxy_pass http://localhost:3002;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

3. **Start Nginx**
   ```bash
   sudo systemctl start nginx
   sudo systemctl enable nginx
   sudo systemctl status nginx
   ```

4. **Test the setup**
   ```bash
   curl http://YOUR_EC2_PUBLIC_IP/health
   ```

---

## 🌐 Phase 3: S3 Frontend Deployment

### Step 1: Create S3 Bucket

1. **Go to AWS S3 Console**
   ```
   https://console.aws.amazon.com/s3/
   ```

2. **Create Bucket**
   - Click "Create bucket"
   - Bucket name: `tradex-frontend` (must be globally unique)
   - Region: Same as your EC2 instance
   - Uncheck "Block all public access"
   - Acknowledge the warning
   - Click "Create bucket"

### Step 2: Configure Bucket for Static Website Hosting

1. **Enable Static Website Hosting**
   - Click on your bucket
   - Go to "Properties" tab
   - Scroll to "Static website hosting"
   - Click "Edit"
   - Enable static website hosting
   - Index document: `index.html`
   - Error document: `index.html` (for React Router)
   - Save changes

2. **Configure Bucket Policy**
   - Go to "Permissions" tab
   - Click "Bucket policy"
   - Add this policy (replace `YOUR_BUCKET_NAME`):
   ```json
   {
       "Version": "2012-10-17",
       "Statement": [
           {
               "Sid": "PublicReadGetObject",
               "Effect": "Allow",
               "Principal": "*",
               "Action": "s3:GetObject",
               "Resource": "arn:aws:s3:::YOUR_BUCKET_NAME/*"
           }
       ]
   }
   ```

### Step 3: Build and Deploy Frontend

1. **Update API Configuration**
   ```bash
   # On your local machine, update the API service
   cd dashboard/src/services
   nano apiService.js
   ```
   
   Change the API_BASE_URL:
   ```javascript
   const API_BASE_URL = 'http://YOUR_EC2_PUBLIC_IP:3002';
   ```

2. **Build the React App**
   ```bash
   cd dashboard
   npm install
   npm run build
   ```

3. **Upload to S3**
   ```bash
   # Install AWS CLI (if not installed)
   # Windows: Download from https://aws.amazon.com/cli/
   # Or use: pip install awscli
   
   # Configure AWS CLI
   aws configure
   # Enter your AWS Access Key ID, Secret Access Key, and region
   
   # Upload build files
   aws s3 sync build/ s3://YOUR_BUCKET_NAME --delete
   ```

4. **Alternative: Manual Upload**
   - Go to your S3 bucket
   - Click "Upload"
   - Select all files from the `build` folder
   - Upload all files
   - Make sure to upload the entire folder structure

### Step 4: Get Website URL

1. **Get Static Website URL**
   - Go to bucket "Properties"
   - Scroll to "Static website hosting"
   - Copy the "Bucket website endpoint"
   - It will look like: `http://YOUR_BUCKET_NAME.s3-website-us-east-1.amazonaws.com`

---

## 🔒 Phase 4: Security Group Configuration

### Step 1: Verify Security Group Rules

1. **Go to EC2 Console → Security Groups**
   ```
   https://console.aws.amazon.com/ec2/v2/home#SecurityGroups:
   ```

2. **Find your security group** (`tradex-sg`)

3. **Verify Inbound Rules**
   ```
   Type          Protocol    Port Range    Source
   SSH           TCP         22           My IP
   HTTP          TCP         80           0.0.0.0/0
   Custom TCP    TCP         3002         0.0.0.0/0
   ```

4. **Add HTTPS if needed**
   ```
   HTTPS         TCP         443          0.0.0.0/0
   ```

### Step 2: Test Security Configuration

1. **Test SSH access**
   ```bash
   ssh -i "your-key.pem" ec2-user@YOUR_EC2_PUBLIC_IP
   ```

2. **Test HTTP access**
   ```bash
   curl http://YOUR_EC2_PUBLIC_IP/health
   ```

3. **Test direct port access**
   ```bash
   curl http://YOUR_EC2_PUBLIC_IP:3002/health
   ```

---

## 🧪 Phase 5: Testing and Verification

### Step 1: Test Backend API

1. **Health Check**
   ```bash
   curl http://YOUR_EC2_PUBLIC_IP/health
   ```

2. **Test Holdings Endpoint**
   ```bash
   curl http://YOUR_EC2_PUBLIC_IP/allHoldings
   ```

3. **Test Marketplace**
   ```bash
   curl http://YOUR_EC2_PUBLIC_IP/marketplace/stocks
   ```

### Step 2: Test Frontend

1. **Open your S3 website URL**
   ```
   http://YOUR_BUCKET_NAME.s3-website-us-east-1.amazonaws.com
   ```

2. **Test API connectivity from frontend**
   - Open browser developer tools
   - Check Network tab for API calls
   - Verify no CORS errors

### Step 3: Test Complete Flow

1. **Register a new user**
2. **Login**
3. **View holdings**
4. **Add stocks to watchlist**
5. **Execute a trade**

---

## 🔧 Troubleshooting Guide

### Common Issues and Solutions

#### 1. **MongoDB Connection Issues**
```bash
# Check MongoDB connection string format
# Ensure password is URL encoded
# Verify network access is set to 0.0.0.0/0

# Test connection from EC2
curl -X GET "http://localhost:3002/health"
```

#### 2. **CORS Errors**
```bash
# In your backend index.js, ensure CORS is configured:
app.use(cors({
  origin: ['http://YOUR_S3_WEBSITE_URL', 'http://localhost:3000'],
  credentials: true
}));
```

#### 3. **EC2 Instance Not Responding**
```bash
# Check if PM2 is running
pm2 status

# Check logs
pm2 logs tradex-backend

# Restart if needed
pm2 restart tradex-backend
```

#### 4. **S3 Website Not Loading**
```bash
# Check bucket policy
# Verify static website hosting is enabled
# Ensure index.html is in root of bucket
```

#### 5. **Security Group Issues**
```bash
# Check if ports 80 and 3002 are open
# Verify source is 0.0.0.0/0 for web access
# Ensure SSH (22) is open for your IP
```

#### 6. **Environment Variables Not Loading**
```bash
# Check .env file exists in backend directory
# Verify file permissions
# Restart PM2 after changes
pm2 restart tradex-backend
```

### Useful Commands

```bash
# Check PM2 status
pm2 status

# View logs
pm2 logs tradex-backend

# Restart application
pm2 restart tradex-backend

# Check disk space
df -h

# Check memory usage
free -h

# Check running processes
ps aux | grep node

# Test database connection
curl http://localhost:3002/health
```

---

## 📊 Final Deployment Summary

Your TradeX application is now deployed with:

- **Database**: MongoDB Atlas (Free tier) ✅
- **Backend**: EC2 t2.micro instance running Node.js ✅
- **Frontend**: S3 static website hosting ✅
- **Domain**: S3 website endpoint ✅

### URLs:
- **Frontend**: `http://YOUR_BUCKET_NAME.s3-website-us-east-1.amazonaws.com`
- **Backend API**: `http://YOUR_EC2_PUBLIC_IP:3002`
- **Health Check**: `http://YOUR_EC2_PUBLIC_IP/health`

### Next Steps (Optional):
1. **Custom Domain**: Use Route 53 for a custom domain
2. **SSL Certificate**: Add HTTPS with AWS Certificate Manager
3. **CDN**: Use CloudFront for better performance
4. **CI/CD**: Set up automated deployments

---

## 🎯 Quick Checklist

- [ ] MongoDB Atlas cluster active and connected
- [ ] EC2 instance launched and configured
- [ ] Node.js and PM2 installed on EC2
- [ ] Backend code deployed and running
- [ ] Security groups configured
- [ ] S3 bucket created and configured
- [ ] Frontend built and deployed to S3
- [ ] API endpoints tested and working
- [ ] Frontend accessible via S3 URL
- [ ] Complete user flow tested

---

## 💡 Tips for Success

1. **Keep it simple**: Don't add complex services initially
2. **Test frequently**: Test each step before moving to the next
3. **Use free tier**: Stay within AWS free tier limits
4. **Monitor costs**: Check AWS billing dashboard regularly
5. **Backup data**: Regular MongoDB Atlas backups
6. **Document changes**: Keep track of configuration changes

---

**🎉 Congratulations! Your TradeX application is now live on AWS!**
