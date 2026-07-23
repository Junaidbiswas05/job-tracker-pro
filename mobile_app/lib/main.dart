import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';

void main() {
  runApp(JobTrackerApp());
}

class JobTrackerApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Job Tracker',
      theme: ThemeData(primarySwatch: Colors.blue),
      home: DashboardScreen(),
    );
  }
}

class DashboardScreen extends StatefulWidget {
  @override
  _DashboardScreenState createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  List applications = [];
  bool isLoading = true;

  @override
  void initState() {
    super.initState();
    fetchApplications();
  }

  fetchApplications() async {
    try {
      // 10.0.2.2 is used to access localhost from Android Emulator
      final response = await http.get(
        Uri.parse('http://10.0.2.2:5000/api/applications'), 
        headers: {'x-auth-token': 'TOKEN_HERE'}
      );
      
      if (response.statusCode == 200) {
        setState(() {
          applications = json.decode(response.body);
          isLoading = false;
        });
      }
    } catch (e) {
      print("Error fetching data: $e");
      setState(() => isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('My Job Applications')),
      body: isLoading 
        ? Center(child: CircularProgressIndicator()) 
        : ListView.builder(
            itemCount: applications.length,
            itemBuilder: (context, index) {
              final app = applications[index];
              return Card(
                margin: EdgeInsets.all(8),
                child: ListTile(
                  title: Text(app['companyName']),
                  subtitle: Text(app['role']),
                  trailing: Chip(
                    label: Text(app['status']),
                    backgroundColor: app['status'] == 'Offered' ? Colors.green[100] : Colors.grey[200],
                  ),
                ),
              );
            },
          ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          // Add Application logic
        },
        child: Icon(Icons.add),
      ),
    );
  }
}
